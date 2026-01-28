import { openai } from "@ai-sdk/openai";
import { streamObject } from "ai";
import type { CollectAndSaveResponse } from "@/lib/flin-overmind/collector.entity";
import { collectAndSave } from "@/actions/flin-overmind/youtube-collector.action";
import { logger } from "@/lib/logger/server-side";
import {
  PromptTypeEnum,
  type PromptType,
  schemaSelector,
  getPromptMap,
  type PromptManagement,
} from "@/lib/flin-overmind/prompt.entity";
import {
  createSummaryData,
  type CreateSummaryDataRequest,
} from "@/actions/flin-overmind";
import { getAllPrompts } from "@/actions/flin-overmind/prompt-management.action";
import { createErrorHandler } from "@/lib/utils/error-handler";

export const maxDuration = 30;

/**
 * 비디오 스크립트를 분석하여 사전 정의된 태그로 분류하는 API
 *
 * POST 요청 본문:
 * {
 *   "videoId": string,              // 비디오 ID
 *   "promptType": string,           // "summaryVideoTagCategories" | "summaryVideoTagRoles" (기본값: "summaryVideoTagCategories")
 *   "model": string                 // 선택사항 (기본값: "gpt-5-nano")
 * }
 */
const LLM_Model = "gpt-5-nano";
const PromptVersion = "0.5-rc1";

// 에러 핸들러 생성
const { logAndReturnError } = createErrorHandler();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      videoId,
      promptType = PromptTypeEnum.summaryVideoTagCategories,
      model = LLM_Model,
    } = body;

    if (!videoId) {
      return logAndReturnError("MISSING_VIDEO_ID");
    }

    const validPromptTypes: PromptType[] = [
      PromptTypeEnum.summaryVideoTagCategories,
      PromptTypeEnum.summaryVideoTagRoles,
    ];

    if (!validPromptTypes.includes(promptType as PromptType)) {
      return logAndReturnError("INVALID_PROMPT_TYPE", {
        promptType,
        validTypes: validPromptTypes.join(", "),
      });
    }

    // 2단계: 프롬프트 조회
    let promptList: PromptManagement[];
    try {
      promptList = await getAllPrompts(PromptVersion);
    } catch (promptError) {
      return logAndReturnError("PROMPT_FETCH_FAILED", {
        promptVersion: PromptVersion,
        error: promptError,
      });
    }

    const promptMap = getPromptMap<PromptType>(
      promptList as PromptManagement[]
    );

    if (!promptMap?.[promptType as PromptType]?.system_prompt) {
      return logAndReturnError("INVALID_PROMPT_TYPE", { promptType });
    }

    // 3단계: YouTube 스크립트 수집
    let collectionYT: CollectAndSaveResponse;
    try {
      collectionYT = await collectAndSave(videoId);
    } catch (collectionError) {
      return logAndReturnError("YOUTUBE_COLLECTION_FAILED", {
        videoId,
        error: collectionError,
      });
    }

    const script = collectionYT?.text_only_ko || collectionYT?.text_only_en;

    if (!script) {
      return logAndReturnError("SCRIPT_NOT_FOUND", {
        videoId,
        hasKoreanScript: !!collectionYT?.text_only_ko,
        hasEnglishScript: !!collectionYT?.text_only_en,
      });
    }

    // 4단계: 스키마 선택
    const selectedSchema = schemaSelector(promptType as PromptType);

    // 프롬프트 구성
    const systemPrompt = promptMap[promptType as PromptType].system_prompt;
    const prompt = `${systemPrompt}\n\n제목: ${collectionYT.title}\n\n스크립트: ${script}`;

    // streamObject 실행
    const result = streamObject({
      model: openai(model),
      schema: selectedSchema,
      prompt,
      onFinish: async ({ object, error, usage }) => {
        if (error) {
          logger.error("Stream finished with error", {
            videoId,
            promptType,
            error,
          });
        } else {
          const createSummaryDataRequest: CreateSummaryDataRequest = {
            video_id: videoId,
            title: collectionYT.title,
            url: collectionYT.url,
            description: collectionYT.description,
            channel_url: collectionYT.channel_url,
            upload_date: collectionYT.upload_date,
            duration: collectionYT.duration,
            view_count: collectionYT.view_count,
            prompt_type: promptType as PromptType,
            language_code: "ko-KR",
            summary: JSON.stringify(object),
            prompt_version: PromptVersion,
            model: LLM_Model,
          };

          await createSummaryData(createSummaryDataRequest);

          logger.info("Stream finished successfully", {
            videoId,
            promptType,
            usage,
          });
        }
      },
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error in video-tag-object-stream:", error);
    return new Response(
      JSON.stringify({
        error: "서버 오류가 발생했습니다.",
        message: error instanceof Error ? error.message : "알 수 없는 오류",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
