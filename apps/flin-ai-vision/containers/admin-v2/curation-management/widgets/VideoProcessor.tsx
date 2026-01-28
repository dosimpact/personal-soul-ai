"use client";

import {
  useCallback,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { useCompletion } from "@ai-sdk/react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { PromptTypeEnum } from "@/lib/flin-overmind/prompt.entity";
import {
  SummaryVideoTagCategoriesSchema,
  SummaryVideoTagRolesSchema,
} from "@/lib/flin-overmind/prompt.entity";
import { collectAndSave } from "@/actions/flin-overmind/youtube-collector.action";
import { getYoutubeVideoInfo } from "@/actions/flin-overmind/youtube-collector-v2.action";
import type { VideoStatus, SummaryType, SummaryStatus } from "../types";
import { SUMMARY_TYPES } from "../types";

export interface VideoProcessorRef {
  getSummaryContent: (summaryType: SummaryType) => string | null;
  restart: () => void;
}

interface VideoProcessorProps {
  videoIndex: number;
  videoId: string;
  onStatusUpdate: (status: VideoStatus) => void;
  onComplete: () => void;
  onError: (error: Error) => void;
}

// 텍스트 기반 요약 타입
const TEXT_SUMMARY_TYPES = [
  "summaryQnA",
  "summaryArticle",
  "summary3line",
  "summaryOneline",
] as const;

// 한글이 포함되어 있는지 확인하는 함수
function containsKorean(text: string): boolean {
  return /[가-힣]/.test(text);
}

// 타이틀 번역 API 호출 함수
async function translateVideoTitle(videoId: string): Promise<void> {
  try {
    const response = await fetch("/api/yt-translate/video-title", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ videoId }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // 이미 번역되었거나 한글이 포함된 경우는 무시
      if (
        errorData.errorCode === "TITLE_ALREADY_TRANSLATED" ||
        errorData.errorCode === "TITLE_ALREADY_KOREAN"
      ) {
        return;
      }
      throw new Error(
        `번역 API 호출 실패: ${response.status} ${errorData.error || ""}`
      );
    }
  } catch (error) {
    // 번역 실패는 로그만 남기고 계속 진행
    console.warn("타이틀 번역 실패:", error);
  }
}

export const VideoProcessor = forwardRef<
  VideoProcessorRef,
  VideoProcessorProps
>(({ videoIndex, videoId, onStatusUpdate, onComplete, onError }, ref) => {
  const statusRef = useRef<VideoStatus>({
    videoId,
    scriptStatus: "idle",
    titleTranslationStatus: "pending",
    summaries: {
      summaryQnA: "pending",
      summaryArticle: "pending",
      summary3line: "pending",
      summaryOneline: "pending",
      summaryVideoTagCategories: "pending",
      summaryVideoTagRoles: "pending",
    },
  });

  const completedRef = useRef(false); // 중복 완료 호출 방지

  // 콜백을 ref로 저장하여 안정적인 참조 유지
  const callbacksRef = useRef({ onStatusUpdate, onComplete, onError });
  useEffect(() => {
    callbacksRef.current = { onStatusUpdate, onComplete, onError };
  }, [onStatusUpdate, onComplete, onError]);

  // 완료 체크 및 콜백 호출
  const checkAndNotifyCompletion = useCallback(() => {
    if (completedRef.current) return; // 이미 완료 처리됨

    const status = statusRef.current;
    const allCompleted = SUMMARY_TYPES.every(
      (type) =>
        status.summaries[type] === "completed" ||
        status.summaries[type] === "error"
    );

    if (allCompleted && status.scriptStatus === "collected") {
      completedRef.current = true;
      callbacksRef.current.onComplete();
    }
  }, []);

  // 상태 업데이트 헬퍼
  const updateSummaryStatus = useCallback(
    (summaryType: SummaryType, status: SummaryStatus) => {
      statusRef.current = {
        ...statusRef.current,
        summaries: {
          ...statusRef.current.summaries,
          [summaryType]: status,
        },
      };
      callbacksRef.current.onStatusUpdate(statusRef.current);
      checkAndNotifyCompletion();
    },
    [checkAndNotifyCompletion]
  );

  const updateAllSummaries = useCallback(
    (status: SummaryStatus) => {
      for (const summaryType of SUMMARY_TYPES) {
        updateSummaryStatus(summaryType, status);
      }
    },
    [updateSummaryStatus]
  );

  // 텍스트 기반 completion 훅들
  const completionQnA = useCompletion({
    id: `video-${videoIndex}-summaryQnA`,
    api: "/api/yt-summary/video-text-stream",
    onFinish: () => updateSummaryStatus("summaryQnA", "completed"),
    onError: () => updateSummaryStatus("summaryQnA", "error"),
  });

  const completionArticle = useCompletion({
    id: `video-${videoIndex}-summaryArticle`,
    api: "/api/yt-summary/video-text-stream",
    onFinish: () => updateSummaryStatus("summaryArticle", "completed"),
    onError: () => updateSummaryStatus("summaryArticle", "error"),
  });

  const completion3line = useCompletion({
    id: `video-${videoIndex}-summary3line`,
    api: "/api/yt-summary/video-text-stream",
    onFinish: () => updateSummaryStatus("summary3line", "completed"),
    onError: () => updateSummaryStatus("summary3line", "error"),
  });

  const completionOneline = useCompletion({
    id: `video-${videoIndex}-summaryOneline`,
    api: "/api/yt-summary/video-text-stream",
    onFinish: () => updateSummaryStatus("summaryOneline", "completed"),
    onError: () => updateSummaryStatus("summaryOneline", "error"),
  });

  // 객체 기반 completion 훅들
  const { submit: submitVideoTagCategories, object: videoTagCategoriesObject } =
    useObject({
      id: `video-${videoIndex}-summaryVideoTagCategories`,
      api: "/api/yt-summary/video-tag-object-stream",
      schema: SummaryVideoTagCategoriesSchema,
      onFinish: () =>
        updateSummaryStatus("summaryVideoTagCategories", "completed"),
      onError: () => updateSummaryStatus("summaryVideoTagCategories", "error"),
    });

  const { submit: submitVideoTagRoles, object: videoTagRolesObject } =
    useObject({
      id: `video-${videoIndex}-summaryVideoTagRoles`,
      api: "/api/yt-summary/video-tag-object-stream",
      schema: SummaryVideoTagRolesSchema,
      onFinish: () => updateSummaryStatus("summaryVideoTagRoles", "completed"),
      onError: () => updateSummaryStatus("summaryVideoTagRoles", "error"),
    });

  // completion 함수들을 ref로 저장
  const completionsRef = useRef({
    text: {
      summaryQnA: completionQnA,
      summaryArticle: completionArticle,
      summary3line: completion3line,
      summaryOneline: completionOneline,
    },
    object: {
      summaryVideoTagCategories: submitVideoTagCategories,
      summaryVideoTagRoles: submitVideoTagRoles,
    },
    updateSummaryStatus,
  });

  useEffect(() => {
    completionsRef.current = {
      text: {
        summaryQnA: completionQnA,
        summaryArticle: completionArticle,
        summary3line: completion3line,
        summaryOneline: completionOneline,
      },
      object: {
        summaryVideoTagCategories: submitVideoTagCategories,
        summaryVideoTagRoles: submitVideoTagRoles,
      },
      updateSummaryStatus,
    };
  }, [
    completionQnA,
    completionArticle,
    completion3line,
    completionOneline,
    submitVideoTagCategories,
    submitVideoTagRoles,
    updateSummaryStatus,
  ]);

  // 처리 시작 여부를 추적
  const processedVideoIdRef = useRef<string | null>(null);
  const processVideoRef = useRef<(() => Promise<void>) | null>(null);

  // 비동기 처리 함수
  const processVideo = useCallback(async () => {
    const completions = completionsRef.current;
    try {
      // 1. 스크립트 수집
      statusRef.current = {
        ...statusRef.current,
        scriptStatus: "collecting",
      };
      callbacksRef.current.onStatusUpdate(statusRef.current);

      await collectAndSave(videoId);

      statusRef.current = {
        ...statusRef.current,
        scriptStatus: "collected",
      };
      callbacksRef.current.onStatusUpdate(statusRef.current);

      // 1.5. 타이틀이 모두 영문인 경우 번역 API 호출
      try {
        // 타이틀 번역 체크 시작
        statusRef.current = {
          ...statusRef.current,
          titleTranslationStatus: "checking",
        };
        callbacksRef.current.onStatusUpdate(statusRef.current);

        const videoInfo = await getYoutubeVideoInfo(videoId);
        const title = videoInfo.title;
        // 한글이 없고, 이미 번역된 제목도 없는 경우 번역 시도
        if (!containsKorean(title)) {
          // 번역 시작
          statusRef.current = {
            ...statusRef.current,
            titleTranslationStatus: "translating",
          };
          callbacksRef.current.onStatusUpdate(statusRef.current);

          await translateVideoTitle(videoId);

          // 번역 완료
          statusRef.current = {
            ...statusRef.current,
            titleTranslationStatus: "completed",
          };
          callbacksRef.current.onStatusUpdate(statusRef.current);
        } else {
          // 한글이 포함되어 있어 번역 불필요
          statusRef.current = {
            ...statusRef.current,
            titleTranslationStatus: "skipped",
          };
          callbacksRef.current.onStatusUpdate(statusRef.current);
        }
      } catch (error) {
        // 타이틀 번역 체크 실패
        statusRef.current = {
          ...statusRef.current,
          titleTranslationStatus: "error",
        };
        callbacksRef.current.onStatusUpdate(statusRef.current);
        console.warn("타이틀 번역 체크 실패:", error);
      }

      // 2. 텍스트 기반 요약 요청 시작 (병렬)
      await Promise.all(
        TEXT_SUMMARY_TYPES.map((type) => {
          completions.updateSummaryStatus(type, "processing");
          return completions.text[type].complete("start", {
            body: {
              videoId,
              schemaType: PromptTypeEnum[type],
            },
          });
        })
      );

      // 3. 객체 기반 요약 요청 시작 (병렬)
      completions.updateSummaryStatus(
        "summaryVideoTagCategories",
        "processing"
      );
      completions.object.summaryVideoTagCategories({
        videoId,
        promptType: PromptTypeEnum.summaryVideoTagCategories,
      });

      completions.updateSummaryStatus("summaryVideoTagRoles", "processing");
      completions.object.summaryVideoTagRoles({
        videoId,
        promptType: PromptTypeEnum.summaryVideoTagRoles,
      });
    } catch (error) {
      statusRef.current = {
        ...statusRef.current,
        scriptStatus: "error",
      };
      callbacksRef.current.onStatusUpdate(statusRef.current);
      updateAllSummaries("error");
      callbacksRef.current.onError(
        error instanceof Error ? error : new Error(String(error))
      );
    }
  }, [videoId, updateAllSummaries]);

  // processVideo 함수를 ref에 저장
  useEffect(() => {
    processVideoRef.current = processVideo;
  }, [processVideo]);

  // videoId가 변경될 때만 실행
  useEffect(() => {
    if (processedVideoIdRef.current === videoId) {
      return;
    }

    processedVideoIdRef.current = videoId;
    completedRef.current = false; // 새 비디오 처리 시작 시 완료 플래그 리셋

    // 초기 상태 설정
    statusRef.current = {
      videoId,
      scriptStatus: "idle",
      titleTranslationStatus: "pending",
      summaries: {
        summaryQnA: "pending",
        summaryArticle: "pending",
        summary3line: "pending",
        summaryOneline: "pending",
        summaryVideoTagCategories: "pending",
        summaryVideoTagRoles: "pending",
      },
    };
    callbacksRef.current.onStatusUpdate(statusRef.current);

    processVideo();
  }, [videoId, processVideo]);

  // 요약 내용을 외부에 노출하기 위한 getter 함수
  const getSummaryContent = useCallback(
    (summaryType: SummaryType): string | null => {
      switch (summaryType) {
        case "summaryQnA":
          return completionQnA.completion || null;
        case "summaryArticle":
          return completionArticle.completion || null;
        case "summary3line":
          return completion3line.completion || null;
        case "summaryOneline":
          return completionOneline.completion || null;
        case "summaryVideoTagCategories":
          return videoTagCategoriesObject
            ? JSON.stringify(videoTagCategoriesObject, null, 2)
            : null;
        case "summaryVideoTagRoles":
          return videoTagRolesObject
            ? JSON.stringify(videoTagRolesObject, null, 2)
            : null;
        default:
          return null;
      }
    },
    [
      completionQnA.completion,
      completionArticle.completion,
      completion3line.completion,
      completionOneline.completion,
      videoTagCategoriesObject,
      videoTagRolesObject,
    ]
  );

  // 재시작 함수
  const restart = useCallback(() => {
    // processedVideoIdRef를 리셋하여 다시 처리되도록 함
    processedVideoIdRef.current = null;
    completedRef.current = false;

    // 초기 상태 설정
    statusRef.current = {
      videoId,
      scriptStatus: "idle",
      titleTranslationStatus: "pending",
      summaries: {
        summaryQnA: "pending",
        summaryArticle: "pending",
        summary3line: "pending",
        summaryOneline: "pending",
        summaryVideoTagCategories: "pending",
        summaryVideoTagRoles: "pending",
      },
    };
    callbacksRef.current.onStatusUpdate(statusRef.current);

    // processedVideoIdRef를 videoId로 설정 (processVideo 실행 전)
    processedVideoIdRef.current = videoId;

    // processVideo 실행
    if (processVideoRef.current) {
      processVideoRef.current();
    }
  }, [videoId]);

  useImperativeHandle(ref, () => ({
    getSummaryContent,
    restart,
  }));

  return null;
});

VideoProcessor.displayName = "VideoProcessor";
