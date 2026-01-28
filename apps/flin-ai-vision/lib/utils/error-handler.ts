import { logger } from "@/lib/logger/server-side";
import { create400Error, create500Error } from "@/lib/error-utils";

// 공통 에러 코드
export const COMMON_ERROR_CODES = {
  MISSING_VIDEO_ID: "MISSING_VIDEO_ID",
  PROMPT_FETCH_FAILED: "PROMPT_FETCH_FAILED",
  YOUTUBE_COLLECTION_FAILED: "YOUTUBE_COLLECTION_FAILED",
  SCRIPT_NOT_FOUND: "SCRIPT_NOT_FOUND",
  INVALID_SCHEMA_TYPE: "INVALID_SCHEMA_TYPE",
  INVALID_PROMPT_TYPE: "INVALID_PROMPT_TYPE",
  AI_STREAM_FAILED: "AI_STREAM_FAILED",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const;

// 에러 설정 타입
export type ErrorConfig = {
  logLevel: "warn" | "error";
  logMessage: string;
  getErrorMessage: (context?: Record<string, unknown>) => string;
  statusCode: 400 | 500;
};

// 공통 에러 설정
export const COMMON_ERROR_CONFIGS: Record<
  keyof typeof COMMON_ERROR_CODES,
  ErrorConfig
> = {
  MISSING_VIDEO_ID: {
    logLevel: "error",
    logMessage: "videoId가 필요합니다",
    getErrorMessage: () => "videoId is required",
    statusCode: 400,
  },
  PROMPT_FETCH_FAILED: {
    logLevel: "error",
    logMessage: "프롬프트 조회 실패",
    getErrorMessage: () => "Failed to fetch prompts from database",
    statusCode: 500,
  },
  YOUTUBE_COLLECTION_FAILED: {
    logLevel: "error",
    logMessage: "YouTube 스크립트 수집 실패",
    getErrorMessage: (context) =>
      `Failed to collect YouTube script for videoId: ${context?.videoId ?? "unknown"}`,
    statusCode: 500,
  },
  SCRIPT_NOT_FOUND: {
    logLevel: "warn",
    logMessage: "스크립트를 찾을 수 없음",
    getErrorMessage: (context) =>
      `No script found for videoId: ${context?.videoId ?? "unknown"}. The video may not have Korean or English subtitles.`,
    statusCode: 400,
  },
  INVALID_SCHEMA_TYPE: {
    logLevel: "error",
    logMessage: "유효하지 않은 스키마 타입",
    getErrorMessage: () => "Invalid schema type",
    statusCode: 400,
  },
  INVALID_PROMPT_TYPE: {
    logLevel: "error",
    logMessage: "유효하지 않은 프롬프트 타입",
    getErrorMessage: (context) =>
      context?.promptType
        ? `Prompt not found for type: ${context.promptType}`
        : `promptType must be one of: ${context?.validTypes ?? "unknown"}`,
    statusCode: 400,
  },
  AI_STREAM_FAILED: {
    logLevel: "error",
    logMessage: "AI 스트리밍 실패",
    getErrorMessage: () => "Failed to process AI streaming request",
    statusCode: 500,
  },
  UNKNOWN_ERROR: {
    logLevel: "error",
    logMessage: "예상치 못한 에러",
    getErrorMessage: (context) =>
      `Unexpected error occurred: ${context?.error instanceof Error ? context.error.message : String(context?.error ?? "알 수 없는 오류")}`,
    statusCode: 500,
  },
};

/**
 * 에러 처리 헬퍼 함수 생성기
 * 각 route에서 사용할 수 있도록 커스텀 에러 코드와 설정을 추가할 수 있습니다.
 *
 * @param customErrorCodes - 추가 에러 코드 (선택사항)
 * @param customErrorConfigs - 추가 에러 설정 (선택사항)
 * @returns logAndReturnError 함수
 */
export function createErrorHandler<
  TCustomErrorCodes extends Record<string, string> = Record<string, never>
>(
  customErrorCodes?: TCustomErrorCodes,
  customErrorConfigs?: Partial<
    Record<
      keyof typeof COMMON_ERROR_CODES | keyof TCustomErrorCodes,
      ErrorConfig
    >
  >
) {
  // 에러 코드 병합
  const errorCodes = {
    ...COMMON_ERROR_CODES,
    ...customErrorCodes,
  } as typeof COMMON_ERROR_CODES & TCustomErrorCodes;

  // 에러 설정 병합
  const errorConfigs = {
    ...COMMON_ERROR_CONFIGS,
    ...customErrorConfigs,
  } as Record<
    keyof typeof COMMON_ERROR_CODES | keyof TCustomErrorCodes,
    ErrorConfig
  >;

  /**
   * 로깅과 함께 에러 응답을 반환하는 헬퍼 함수
   */
  const logAndReturnError = (
    errorCode: keyof typeof errorCodes,
    context?: Record<string, unknown>
  ) => {
    const config = errorConfigs[errorCode];
    if (!config) {
      // 설정이 없는 경우 기본 에러 처리
      logger.error("알 수 없는 에러 코드", {
        errorCode: String(errorCode),
        ...context,
      });
      return create500Error(
        String(errorCode),
        "An unknown error occurred"
      );
    }

    const errorMessage = config.getErrorMessage(context);

    if (config.logLevel === "warn") {
      logger.warn(config.logMessage, {
        errorCode: errorCodes[errorCode],
        ...context,
      });
    } else {
      logger.error(config.logMessage, {
        errorCode: errorCodes[errorCode],
        ...context,
      });
    }

    return config.statusCode === 400
      ? create400Error(errorCodes[errorCode], errorMessage)
      : create500Error(errorCodes[errorCode], errorMessage);
  };

  return {
    errorCodes,
    errorConfigs,
    logAndReturnError,
  };
}

