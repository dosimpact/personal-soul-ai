import { getAllPrompts } from "@/actions/flin-overmind/prompt-management.action";
import { collectAndSave } from "@/actions/flin-overmind/youtube-collector.action";
import type {
  PromptManagement,
  PromptType,
} from "@/lib/flin-overmind/prompt.entity";
import {
  getPromptMap,
  PromptTypeEnum,
} from "@/lib/flin-overmind/prompt.entity";
import { create400Error, create500Error } from "@/lib/error-utils";
import { logger } from "@/lib/logger/server-side";
import type { NextRequest } from "next/server";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";
import {
  createSummaryData,
  type CreateSummaryDataRequest,
} from "@/actions/flin-overmind";
import type { CollectAndSaveResponse } from "@/lib/flin-overmind/collector.entity";
import { extractCompletionTextMessages } from "@/lib/message-utils";

const PromptVersion = "0.5-rc1";
const LLM_Model = "gpt-5-nano";
const LLM_Model_Fast = "gpt-4o-mini";

const LLM_Model_Map = {
  [PromptTypeEnum.summary3line]: LLM_Model_Fast,
  [PromptTypeEnum.summaryArticle]: LLM_Model_Fast,
  [PromptTypeEnum.summaryQnA]: LLM_Model,
  [PromptTypeEnum.summaryVideoTagCategories]: LLM_Model,
  [PromptTypeEnum.summaryVideoTagRoles]: LLM_Model,
  [PromptTypeEnum.translateVideoTitleToKoKr]: LLM_Model,
};

// 에러 코드 정의
const ERROR_CODES = {
  // 400 - 클라이언트 에러
  MISSING_VIDEO_ID: "MISSING_VIDEO_ID",
  MISSING_SCHEMA_TYPE: "MISSING_SCHEMA_TYPE",
  INVALID_SCHEMA_TYPE: "INVALID_SCHEMA_TYPE",
  SCRIPT_NOT_FOUND: "SCRIPT_NOT_FOUND",

  // 500 - 서버 에러
  PROMPT_FETCH_FAILED: "PROMPT_FETCH_FAILED",
  YOUTUBE_COLLECTION_FAILED: "YOUTUBE_COLLECTION_FAILED",
  AI_STREAM_FAILED: "AI_STREAM_FAILED",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

// UI - useCompletion
// Router Handler response examples
/*
data: {"type":"start"}
data: {"type":"start-step"}
data: {"type":"reasoning-start","id":"rs_0c158a801214f5f90069073680702081929fc1e9c134ccbd53:0","providerMetadata":{"openai":{"itemId":"rs_0c158a801214f5f90069073680702081929fc1e9c134ccbd53","reasoningEncryptedContent":null}}}
data: {"type":"reasoning-end","id":"rs_0c158a801214f5f90069073680702081929fc1e9c134ccbd53:0","providerMetadata":{"openai":{"itemId":"rs_0c158a801214f5f90069073680702081929fc1e9c134ccbd53","reasoningEncryptedContent":null}}}
data: {"type":"text-start","id":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473","providerMetadata":{"openai":{"itemId":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473"}}}
data: {"type":"text-delta","id":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473","delta":"-"}
data: {"type":"text-delta","id":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473","delta":" 투자"}
data: {"type":"text-delta","id":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473","delta":" 기"}
data: {"type":"text-end","id":"msg_0c158a801214f5f9006907368a489c819295ebddf7f1614473"}
data: {"type":"finish-step"}
data: {"type":"finish"}
data: [DONE]
*/

export async function POST(request: NextRequest) {
  try {
    // 1단계: 요청 파라미터 검증
    let body: { videoId?: string; schemaType?: string; prompt: string };
    try {
      body = await request.json();

      logger.info("요청 파라미터 파싱 성공", { body });
    } catch (error) {
      logger.error("요청 JSON 파싱 실패", {
        errorCode: ERROR_CODES.MISSING_VIDEO_ID,
        error,
      });

      return create400Error(
        ERROR_CODES.MISSING_VIDEO_ID,
        "Invalid JSON in request body"
      );
    }

    const videoId = body.videoId;
    const promptType = body.schemaType as PromptType;

    if (!videoId || !promptType) {
      return create400Error(
        ERROR_CODES.MISSING_VIDEO_ID,
        "promptType or videoId is required"
      );
    }

    // 2단계: 프롬프트 조회
    let promptList: PromptManagement[];
    try {
      promptList = await getAllPrompts(PromptVersion);
    } catch (promptError) {
      logger.error("프롬프트 조회 실패", {
        errorCode: ERROR_CODES.PROMPT_FETCH_FAILED,
        promptVersion: PromptVersion,
        error: promptError,
      });

      return create500Error(
        ERROR_CODES.PROMPT_FETCH_FAILED,
        "Failed to fetch prompts from database"
      );
    }

    const promptMap = getPromptMap<PromptType>(
      promptList as PromptManagement[]
    );

    if (!promptMap?.[promptType]?.system_prompt) {
      return create400Error(
        ERROR_CODES.INVALID_SCHEMA_TYPE,
        "Invalid schema type"
      );
    }

    // 3단계: YouTube 스크립트 수집
    let collectionYT: CollectAndSaveResponse;
    try {
      collectionYT = await collectAndSave(videoId);
    } catch (collectionError) {
      logger.error("YouTube 스크립트 수집 실패", {
        errorCode: ERROR_CODES.YOUTUBE_COLLECTION_FAILED,
        videoId,
        error: collectionError,
      });

      return create500Error(
        ERROR_CODES.YOUTUBE_COLLECTION_FAILED,
        `Failed to collect YouTube script for videoId: ${videoId}`
      );
    }

    const script = collectionYT?.text_only_ko || collectionYT?.text_only_en;

    if (!script) {
      logger.warn("스크립트를 찾을 수 없음", {
        errorCode: ERROR_CODES.SCRIPT_NOT_FOUND,
        videoId,
        hasKoreanScript: !!collectionYT?.text_only_ko,
        hasEnglishScript: !!collectionYT?.text_only_en,
      });
      return create400Error(
        ERROR_CODES.SCRIPT_NOT_FOUND,
        `No script found for videoId: ${videoId}. The video may not have Korean or English subtitles.`
      );
    }

    // 4단계: AI 스트리밍 호출
    try {
      logger.info("AI 텍스트 스트리밍 시작", {
        videoId,
        promptType,
        scriptLength: script.length,
      });

      const promptText = `
${promptMap?.[promptType]?.system_prompt}
[script]
${script}`;

      const streaming = streamText({
        model: openai(LLM_Model_Map[promptType]),
        prompt: promptText,
      });

      // TODO 스트리밍이 종료되면 콜백이 있는가?

      return streaming.toUIMessageStreamResponse({
        onError: (error) => {
          logger.error("AI 스트리밍 오류", {
            errorCode: ERROR_CODES.AI_STREAM_FAILED,
            videoId,
            promptType,
            error: error,
          });
          return "";
        },
        onFinish: async (result) => {
          const createSummaryDataRequest: CreateSummaryDataRequest = {
            video_id: videoId,
            title: collectionYT.title,
            url: collectionYT.url,
            description: collectionYT.description,
            channel_url: collectionYT.channel_url,
            upload_date: collectionYT.upload_date,
            duration: collectionYT.duration,
            view_count: collectionYT.view_count,
            prompt_type: promptType,
            language_code: "ko-KR",
            // UIMessage
            summary: extractCompletionTextMessages(result.messages),
            prompt_version: PromptVersion,
            model: LLM_Model,
          };

          await createSummaryData(createSummaryDataRequest);

          logger.info("AI 스트리밍 완료", {
            createSummaryDataRequest,
            videoId,
            promptType,
          });
        },
      });
    } catch (aiError) {
      logger.error("AI 스트리밍 실패", {
        errorCode: ERROR_CODES.AI_STREAM_FAILED,
        videoId,
        promptType,
        error: aiError,
      });

      return create500Error(
        ERROR_CODES.AI_STREAM_FAILED,
        "Failed to process AI streaming request"
      );
    }
  } catch (error) {
    logger.error("예상치 못한 에러", {
      errorCode: ERROR_CODES.UNKNOWN_ERROR,
      error: error,
    });

    return create500Error(
      ERROR_CODES.UNKNOWN_ERROR,
      `Unexpected error occurred: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
