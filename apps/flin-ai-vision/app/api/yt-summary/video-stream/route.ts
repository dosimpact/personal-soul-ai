import { getAllPrompts } from "@/actions/flin-overmind/prompt-management.action";
import { collectAndSave } from "@/actions/flin-overmind/youtube-collector.action";
import type {
  PromptManagement,
  PromptType,
} from "@/lib/flin-overmind/prompt.entity";
import {
  getPromptMap,
  schemaSelector,
} from "@/lib/flin-overmind/prompt.entity";
import { create400Error, create500Error } from "@/lib/error-utils";
import { logger } from "@/lib/logger/server-side";
import type { NextRequest } from "next/server";
import { openai } from "@ai-sdk/openai";
import { streamObject } from "ai";
import { z } from "zod";

const PromptVersion = "0.2";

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

export async function POST(request: NextRequest) {
  try {
    // 1단계: 요청 파라미터 검증
    let body: { videoId?: string; schemaType?: string };
    try {
      body = await request.json();
      logger.info("요청 파라미터 파싱 성공", { body });
    } catch (parseError) {
      logger.error("요청 JSON 파싱 실패", {
        errorCode: ERROR_CODES.MISSING_VIDEO_ID,
        error: parseError,
      });
      return create400Error(
        ERROR_CODES.MISSING_VIDEO_ID,
        "Invalid JSON in request body"
      );
    }

    const videoId = body.videoId;
    const schemaType = body.schemaType as PromptType;

    if (!videoId || !schemaType) {
      return create400Error(
        ERROR_CODES.MISSING_VIDEO_ID,
        "schemaType or videoId is required"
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

    // 3단계: YouTube 스크립트 수집
    let collectionYT: { text_only_ko?: string; text_only_en?: string } | null;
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
      const selectedSchema = schemaSelector(schemaType);

      logger.info("AI 스트리밍 시작", {
        videoId,
        schemaType,
        scriptLength: script.length,
      });

      const streaming = streamObject({
        // 특정 버전만 array 타입 지원
        model: openai("gpt-4.1-nano"),
        output: "array",
        mode: "auto",
        prompt: `${promptMap?.[schemaType]?.system_prompt}\n\n${script}`,
        //@ts-ignore
        schema: selectedSchema,
      });

      // 스트리밍 끝나고 데이터 저장 (추후 구현 예정)
      return streaming.toTextStreamResponse();
    } catch (aiError) {
      logger.error("AI 스트리밍 실패", {
        errorCode: ERROR_CODES.AI_STREAM_FAILED,
        videoId,
        schemaType,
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
