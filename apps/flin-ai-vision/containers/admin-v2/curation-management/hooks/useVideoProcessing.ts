import { useState, useCallback, useRef } from "react";
import type { VideoStatus } from "../types";
import { isVideoCompleted, createInitialVideoStatus } from "../utils/video-status";

const MAX_WAIT_TIME = 5 * 60 * 1000; // 5분
const POLL_INTERVAL = 500; // 500ms

interface UseVideoProcessingOptions {
  videoCount: number;
  isSequentialMode: boolean;
  onAllComplete?: () => void;
}

export function useVideoProcessing({
  videoCount,
  isSequentialMode,
  onAllComplete,
}: UseVideoProcessingOptions) {
  const [videoStatuses, setVideoStatuses] = useState<VideoStatus[]>(() =>
    Array.from({ length: videoCount }, () => createInitialVideoStatus())
  );
  const [processingVideoIds, setProcessingVideoIds] = useState<string[]>([]);

  // 비디오 상태 업데이트
  const updateVideoStatus = useCallback((index: number, status: VideoStatus) => {
    setVideoStatuses((prev) => {
      const newStatuses = [...prev];
      newStatuses[index] = status;
      return newStatuses;
    });
  }, []);

  // 비디오 상태 초기화
  const initializeVideoStatus = useCallback(
    (index: number, videoId: string) => {
      const status: VideoStatus = {
        videoId,
        scriptStatus: "collecting",
        summaries: {
          summaryQnA: "pending",
          summaryArticle: "pending",
          summary3line: "pending",
          summaryOneline: "pending",
          summaryVideoTagCategories: "pending",
          summaryVideoTagRoles: "pending",
        },
      };
      updateVideoStatus(index, status);
    },
    [updateVideoStatus]
  );

  // 비디오 완료 대기 (폴링 방식)
  const waitForVideoCompletion = useCallback(
    (index: number, videoId: string): Promise<void> => {
      return new Promise<void>((resolve) => {
        const startTime = Date.now();

        const checkComplete = () => {
          // 타임아웃 체크
          if (Date.now() - startTime > MAX_WAIT_TIME) {
            console.warn(`비디오 ${index + 1} 처리 타임아웃`);
            resolve();
            return;
          }

          // 최신 상태 확인
          setVideoStatuses((currentStatuses) => {
            const status = currentStatuses[index];
            if (!status || status.videoId !== videoId) {
              setTimeout(checkComplete, POLL_INTERVAL);
              return currentStatuses;
            }

            if (isVideoCompleted(status)) {
              console.log(`비디오 ${index + 1} 처리 완료`);
              resolve();
              return currentStatuses;
            }

            setTimeout(checkComplete, POLL_INTERVAL);
            return currentStatuses;
          });
        };

        checkComplete();
      });
    },
    []
  );

  // 순차 처리
  const processSequentially = useCallback(
    async (videoIds: string[]) => {
      for (let i = 0; i < videoIds.length; i++) {
        const videoId = videoIds[i];
        initializeVideoStatus(i, videoId);
        setProcessingVideoIds([videoId]);
        await waitForVideoCompletion(i, videoId);
        setProcessingVideoIds([]);
      }
    },
    [initializeVideoStatus, waitForVideoCompletion]
  );

  // 병렬 처리
  const processInParallel = useCallback(
    async (videoIds: string[]) => {
      // 모든 비디오 상태 초기화
      for (let index = 0; index < videoIds.length; index++) {
        initializeVideoStatus(index, videoIds[index]);
      }
      setProcessingVideoIds(videoIds);

      // 모든 비디오가 완료될 때까지 대기
      await new Promise<void>((resolve) => {
        const startTime = Date.now();

        const checkComplete = () => {
          // 타임아웃 체크
          if (Date.now() - startTime > MAX_WAIT_TIME) {
            console.warn("병렬 처리 타임아웃");
            resolve();
            return;
          }

          // 최신 상태 확인
          setVideoStatuses((currentStatuses) => {
            const allCompleted = currentStatuses
              .slice(0, videoIds.length)
              .every((status) => isVideoCompleted(status));

            if (allCompleted) {
              console.log("모든 비디오 병렬 처리 완료");
              resolve();
              return currentStatuses;
            }

            setTimeout(checkComplete, POLL_INTERVAL);
            return currentStatuses;
          });
        };

        checkComplete();
      });

      setProcessingVideoIds([]);
    },
    [initializeVideoStatus]
  );

  // 비디오 처리 시작
  const processVideos = useCallback(
    async (videoIds: string[]) => {
      if (isSequentialMode) {
        await processSequentially(videoIds);
      } else {
        await processInParallel(videoIds);
      }
      onAllComplete?.();
    },
    [isSequentialMode, processSequentially, processInParallel, onAllComplete]
  );

  // 상태 초기화
  const resetStatuses = useCallback(() => {
    setVideoStatuses(
      Array.from({ length: videoCount }, () => createInitialVideoStatus())
    );
    setProcessingVideoIds([]);
  }, [videoCount]);

  // 비디오 개수 변경 시 상태 조정
  const adjustStatusesForCount = useCallback(
    (newCount: number) => {
      setVideoStatuses((prev) =>
        Array.from({ length: newCount }, (_, i) => {
          const existingStatus = prev[i];
          return existingStatus || createInitialVideoStatus();
        })
      );
    },
    []
  );

  return {
    videoStatuses,
    processingVideoIds,
    updateVideoStatus,
    processVideos,
    resetStatuses,
    adjustStatusesForCount,
  };
}

