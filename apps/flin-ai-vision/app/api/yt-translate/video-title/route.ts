import { getAllPrompts } from "@/actions/flin-overmind/prompt-management.action";
import {
  getYoutubeVideoInfo,
  upsertYoutubeVideoInfo,
} from "@/actions/flin-overmind/youtube-collector-v2.action";
import type {
  PromptManagement,
  PromptType,
} from "@/lib/flin-overmind/prompt.entity";
import {
  getPromptMap,
  schemaSelector,
  PromptTypeEnum,
} from "@/lib/flin-overmind/prompt.entity";
import { create400Error, create500Error } from "@/lib/error-utils";
import { logger } from "@/lib/logger/server-side";
import type { NextRequest } from "next/server";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";

const PromptVersion = "0.5-rc1";
const LLM_Model = "gpt-5-nano";

// 에러 코드 정의
const ERROR_CODES = {
  // 400 - 클라이언트 에러
  MISSING_VIDEO_ID: "MISSING_VIDEO_ID",
  VIDEO_INFO_NOT_FOUND: "VIDEO_INFO_NOT_FOUND",
  TITLE_ALREADY_KOREAN: "TITLE_ALREADY_KOREAN",
  TITLE_ALREADY_TRANSLATED: "TITLE_ALREADY_TRANSLATED",

  // 500 - 서버 에러
  PROMPT_FETCH_FAILED: "PROMPT_FETCH_FAILED",
  VIDEO_INFO_FETCH_FAILED: "VIDEO_INFO_FETCH_FAILED",
  AI_TRANSLATION_FAILED: "AI_TRANSLATION_FAILED",
  UPDATE_FAILED: "UPDATE_FAILED",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

// 한글이 포함되어 있는지 확인하는 함수
function containsKorean(text: string): boolean {
  return /[가-힣]/.test(text);
}

export async function POST(request: NextRequest) {
  try {
    // 1단계: 요청 파라미터 검증
    let body: { videoId?: string };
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

    if (!videoId) {
      return create400Error(
        ERROR_CODES.MISSING_VIDEO_ID,
        "videoId is required"
      );
    }

    // 2단계: 비디오 정보 조회
    let videoInfo;
    try {
      videoInfo = await getYoutubeVideoInfo(videoId);
    } catch (error) {
      logger.error("비디오 정보 조회 실패", {
        errorCode: ERROR_CODES.VIDEO_INFO_FETCH_FAILED,
        videoId,
        error,
      });

      return create500Error(
        ERROR_CODES.VIDEO_INFO_FETCH_FAILED,
        `Failed to fetch video info for videoId: ${videoId}`
      );
    }

    const title = videoInfo.title;

    if (!title) {
      return create400Error(
        ERROR_CODES.VIDEO_INFO_NOT_FOUND,
        "Video title not found"
      );
    }

    // 이미 한국어 제목이 있는지 확인 (타입에 없을 수 있으므로 타입 단언 사용)
    const videoInfoWithKoKr = videoInfo as typeof videoInfo & {
      title_ko_kr?: string | null;
    };

    if (videoInfoWithKoKr.title_ko_kr) {
      logger.info("이미 번역된 제목이 존재함", {
        videoId,
        title_ko_kr: videoInfoWithKoKr.title_ko_kr,
      });

      return create400Error(
        ERROR_CODES.TITLE_ALREADY_TRANSLATED,
        "Title already translated"
      );
    }

    // 3단계: 제목이 영어인지 확인
    if (containsKorean(title)) {
      logger.info("제목에 이미 한글이 포함되어 있음", {
        videoId,
        title,
      });

      return create400Error(
        ERROR_CODES.TITLE_ALREADY_KOREAN,
        "Title already contains Korean characters"
      );
    }

    // 4단계: 프롬프트 조회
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

    const promptMap = getPromptMap<PromptType>(promptList);
    const promptType: PromptType = PromptTypeEnum.translateVideoTitleToKoKr;

    if (!promptMap?.[promptType]?.system_prompt) {
      return create500Error(
        ERROR_CODES.PROMPT_FETCH_FAILED,
        "translateVideoTitleToKoKr prompt not found"
      );
    }

    // 5단계: AI 번역 호출
    try {
      logger.info("AI 제목 번역 시작", {
        videoId,
        title,
      });

      const selectedSchema = schemaSelector(promptType);
      const promptText = `${promptMap[promptType].system_prompt}\n\n제목: ${title}`;

      const result = await generateObject({
        model: openai(LLM_Model),
        schema: selectedSchema,
        prompt: promptText,
      });

      const translatedTitle =
        result.object.type === "translate_video_title"
          ? result.object.text
          : null;

      if (!translatedTitle) {
        logger.error("번역 결과에서 제목을 추출할 수 없음", {
          videoId,
          result: result.object,
        });

        return create500Error(
          ERROR_CODES.AI_TRANSLATION_FAILED,
          "Failed to extract translated title from AI response"
        );
      }

      logger.info("AI 제목 번역 완료", {
        videoId,
        originalTitle: title,
        translatedTitle,
      });

      // 6단계: 번역된 제목 업데이트
      let updatedVideoInfo;
      try {
        updatedVideoInfo = await upsertYoutubeVideoInfo(videoId, {
          title_ko_kr: translatedTitle,
        });
      } catch (error) {
        logger.error("제목 업데이트 실패", {
          errorCode: ERROR_CODES.UPDATE_FAILED,
          videoId,
          translatedTitle,
          error,
        });

        return create500Error(
          ERROR_CODES.UPDATE_FAILED,
          `Failed to update title_ko_kr for videoId: ${videoId}`
        );
      }

      logger.info("제목 업데이트 완료", {
        videoId,
        translatedTitle,
      });

      return Response.json({
        success: true,
        data: {
          videoId,
          originalTitle: title,
          translatedTitle,
          updated: updatedVideoInfo,
        },
      });
    } catch (aiError) {
      logger.error("AI 번역 실패", {
        errorCode: ERROR_CODES.AI_TRANSLATION_FAILED,
        videoId,
        title,
        error: aiError,
      });

      return create500Error(
        ERROR_CODES.AI_TRANSLATION_FAILED,
        "Failed to translate video title"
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
