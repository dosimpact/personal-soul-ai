"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState, useEffect, useCallback, useRef } from "react";
import { ContentInputField } from "../elements/ContentInputField";
import type {
  ManageContentModalProps,
  ContentFormData,
  VideoStatus,
} from "../types";
import {
  createInitialVideoStatus,
  isVideoCompleted,
} from "../utils/video-status";
import { extractVideoId } from "@/components/utils/youtube-url-parser";
import { toast } from "@/components/sonnar";
import { VideoProcessingStatus } from "./VideoProcessingStatus";
import { VideoProcessor, type VideoProcessorRef } from "./VideoProcessor";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const DEFAULT_VIDEO_COUNT = 3;
const COMPLETION_CHECK_INTERVAL = 500; // 500ms
const MAX_WAIT_TIME = 5 * 60 * 1000; // 5분

type CompletionResult = "completed" | "error" | "timeout" | "cancelled";
type VideoStatusesUpdater =
  | VideoStatus[]
  | ((prevState: VideoStatus[]) => VideoStatus[]);

export function ManageContentModal({
  isOpen,
  onClose,
  curation,
  onSuccess,
}: ManageContentModalProps) {
  const processorRefs = useRef<Map<number, VideoProcessorRef>>(new Map());

  const [videoCount, setVideoCount] = useState(DEFAULT_VIDEO_COUNT);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [isSequentialMode, setIsSequentialMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingVideoIds, setProcessingVideoIds] = useState<string[]>([]);

  const [expandedSummaries, setExpandedSummaries] = useState<
    Record<string, Set<keyof VideoStatus["summaries"]>>
  >({});

  const [videoStatuses, setVideoStatusesState] = useState<VideoStatus[]>(() =>
    Array.from({ length: DEFAULT_VIDEO_COUNT }, () =>
      createInitialVideoStatus()
    )
  );
  const videoStatusesRef = useRef<VideoStatus[]>(videoStatuses);
  const setVideoStatuses = useCallback((updater: VideoStatusesUpdater) => {
    setVideoStatusesState((prevState) => {
      const nextState =
        typeof updater === "function"
          ? (updater as (prev: VideoStatus[]) => VideoStatus[])(prevState)
          : updater;
      videoStatusesRef.current = nextState;
      return nextState;
    });
  }, []);

  // 비디오 개수 변경 시 상태 초기화
  useEffect(() => {
    setFormData((prev) => {
      const newFormData: Record<string, string> = {};
      for (let i = 0; i < videoCount; i++) {
        newFormData[`videoId${i + 1}`] = prev[`videoId${i + 1}`] || "";
      }
      return newFormData;
    });
    setVideoStatuses((prev) =>
      Array.from(
        { length: videoCount },
        (_, i) => prev[i] ?? createInitialVideoStatus()
      )
    );
  }, [videoCount, setVideoStatuses]);

  // ??
  useEffect(() => {
    if (curation) {
      const videoIds = Array.isArray(curation.video_ids)
        ? curation.video_ids
        : [];
      const newFormData: Record<string, string> = {};
      videoIds.forEach((id, index) => {
        newFormData[`videoId${index + 1}`] = String(id || "");
      });
      setFormData(newFormData);
      setVideoCount(Math.max(videoIds.length, DEFAULT_VIDEO_COUNT));
    }
  }, [curation]);

  // 비디오 상태 업데이트 핸들러
  const handleVideoStatusUpdate = useCallback(
    (videoIndex: number) => (status: VideoStatus) => {
      setVideoStatuses((prev) => {
        const newStatuses = [...prev];
        newStatuses[videoIndex] = status;
        return newStatuses;
      });
    },
    [setVideoStatuses]
  );

  // 비디오 완료 핸들러
  const handleVideoComplete = useCallback(
    (videoIndex: number) => () => {
      setProcessingVideoIds((prev) => {
        const status = videoStatusesRef.current[videoIndex];
        if (status?.videoId) {
          return prev.filter((id) => id !== status.videoId);
        }
        return prev;
      });
    },
    []
  );

  // 비디오 에러 핸들러
  const handleVideoError = useCallback(
    (videoIndex: number) => (error: Error) => {
      toast.error(`비디오 ${videoIndex + 1} 처리 실패`, {
        description: error.message,
      });
      setProcessingVideoIds((prev) => {
        const status = videoStatusesRef.current[videoIndex];
        if (status?.videoId) {
          return prev.filter((id) => id !== status.videoId);
        }
        return prev;
      });
    },
    []
  );

  // 비디오 재시작 핸들러
  const handleVideoRestart = useCallback(
    (videoIndex: number) => () => {
      const processor = processorRefs.current.get(videoIndex);
      if (processor) {
        processor.restart();
        // 재시작 시 처리 중 목록에 추가
        const status = videoStatusesRef.current[videoIndex];
        if (status?.videoId) {
          const videoId = status.videoId;
          setProcessingVideoIds((prev) => {
            if (!prev.includes(videoId)) {
              return [...prev, videoId];
            }
            return prev;
          });
        }
      }
    },
    []
  );

  // 비디오 완료 대기 Promise 생성
  const waitForVideoCompletion = useCallback(
    (videoIndex: number, videoId: string): Promise<CompletionResult> => {
      return new Promise((resolve) => {
        const startTime = Date.now();
        let timeoutId: ReturnType<typeof setTimeout> | null = null;

        const settle = (result: CompletionResult) => {
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
          resolve(result);
        };

        const checkComplete = () => {
          const status = videoStatusesRef.current[videoIndex];

          if (!status || !status.videoId) {
            if (Date.now() - startTime > MAX_WAIT_TIME) {
              settle("timeout");
              return;
            }
            timeoutId = setTimeout(checkComplete, COMPLETION_CHECK_INTERVAL);
            return;
          }

          if (status.videoId !== videoId) {
            settle("cancelled");
            return;
          }

          if (isVideoCompleted(status)) {
            settle("completed");
            return;
          }

          if (status.scriptStatus === "error") {
            settle("error");
            return;
          }

          if (Date.now() - startTime > MAX_WAIT_TIME) {
            settle("timeout");
            return;
          }

          timeoutId = setTimeout(checkComplete, COMPLETION_CHECK_INTERVAL);
        };

        checkComplete();
      });
    },
    []
  );

  const initializeProcessingStatuses = useCallback(
    (videoIds: string[]) => {
      setVideoStatuses(() =>
        Array.from({ length: videoCount }, (_, index) => {
          const id = videoIds[index];
          if (!id) {
            return createInitialVideoStatus();
          }
          const baseStatus = createInitialVideoStatus();
          return {
            ...baseStatus,
            videoId: id,
            scriptStatus: "collecting",
          };
        })
      );
    },
    [setVideoStatuses, videoCount]
  );

  const handleSubmit = async () => {
    // 모든 비디오 입력 확인
    const allFilled = Array.from({ length: videoCount }, (_, i) => {
      const videoId = formData[`videoId${i + 1}`];
      return videoId?.trim();
    }).every(Boolean);

    if (!allFilled) {
      return;
    }

    // YouTube URL에서 videoId 추출
    const videoIds: (string | null)[] = Array.from(
      { length: videoCount },
      (_, i) => {
        const videoId = formData[`videoId${i + 1}`];
        return videoId ? extractVideoId(videoId) : null;
      }
    );

    // 유효성 검증
    const invalidIndexes = videoIds
      .map((id, index) => (id ? null : index))
      .filter((index) => index !== null) as number[];

    if (invalidIndexes.length > 0) {
      toast.error("유효하지 않은 YouTube URL이 있습니다", {
        description: `콘텐츠 ${invalidIndexes.map((i) => i + 1).join(", ")}의 URL이 유효하지 않습니다.`,
      });
      return;
    }

    const validVideoIdsToProcess = videoIds.filter(
      (id): id is string => id !== null
    );

    if (validVideoIdsToProcess.length === 0) {
      return;
    }

    setIsProcessing(true);
    setExpandedSummaries({});
    processorRefs.current.clear();
    initializeProcessingStatuses(validVideoIdsToProcess);

    try {
      const failureIndexes: number[] = [];

      if (isSequentialMode) {
        for (let i = 0; i < validVideoIdsToProcess.length; i++) {
          const videoId = validVideoIdsToProcess[i];
          setProcessingVideoIds([videoId]);

          const result = await waitForVideoCompletion(i, videoId);

          if (result !== "completed") {
            failureIndexes.push(i);
            setProcessingVideoIds((prev) =>
              prev.filter((id) => id !== videoId)
            );

            if (result === "timeout") {
              toast.warning(`비디오 ${i + 1} 처리 시간이 초과되었습니다`, {
                description: "잠시 후 다시 시도해주세요.",
              });
            }
          }
        }

        setProcessingVideoIds([]);
      } else {
        setProcessingVideoIds(validVideoIdsToProcess);

        const parallelResults = await Promise.all(
          validVideoIdsToProcess.map((videoId, index) =>
            waitForVideoCompletion(index, videoId).then((result) => ({
              index,
              videoId,
              result,
            }))
          )
        );

        for (const { index, videoId, result } of parallelResults) {
          if (result !== "completed") {
            failureIndexes.push(index);
            setProcessingVideoIds((prev) =>
              prev.filter((id) => id !== videoId)
            );

            if (result === "timeout") {
              toast.warning(`비디오 ${index + 1} 처리 시간이 초과되었습니다`, {
                description: "잠시 후 다시 시도해주세요.",
              });
            }
          }
        }
      }

      if (failureIndexes.length > 0) {
        toast.error("일부 콘텐츠 처리에 실패했습니다", {
          description: `실패한 콘텐츠: ${failureIndexes
            .map((i) => i + 1)
            .join(", ")}`,
        });
        return;
      }

      if (validVideoIdsToProcess.length === videoCount) {
        const successData: ContentFormData = {
          videoId1: validVideoIdsToProcess[0] || "",
          videoId2: validVideoIdsToProcess[1] || "",
          videoId3: validVideoIdsToProcess[2] || "",
        };
        await onSuccess(successData);
      }

      handleClose();
      toast.success("모든 콘텐츠 처리가 완료되었습니다");
    } catch (error) {
      console.error("처리 중 오류:", error);
      toast.error("처리 중 오류가 발생했습니다", {
        description: error instanceof Error ? error.message : "알 수 없는 오류",
      });
    } finally {
      setIsProcessing(false);
      setProcessingVideoIds([]);
    }
  };

  const handleClose = () => {
    if (isProcessing) {
      return;
    }

    const newFormData: Record<string, string> = {};
    for (let i = 0; i < videoCount; i++) {
      newFormData[`videoId${i + 1}`] = "";
    }
    setFormData(newFormData);
    setVideoStatuses(
      Array.from({ length: videoCount }, () => createInitialVideoStatus())
    );
    setProcessingVideoIds([]);
    setExpandedSummaries({});
    processorRefs.current.clear();
    onClose();
  };

  const allFilled = Array.from({ length: videoCount }, (_, i) => {
    const videoId = formData[`videoId${i + 1}`];
    return videoId?.trim();
  }).every(Boolean);

  // 접기/열기 상태 토글
  const toggleSummaryExpanded = useCallback(
    (
      videoIndex: number,
      summaryType: keyof VideoStatus["summaries"],
      shouldExpand: boolean
    ) => {
      const key = `video-${videoIndex}`;
      setExpandedSummaries((prev) => {
        const current = prev[key] || new Set<keyof VideoStatus["summaries"]>();
        const nextSet = new Set(current);

        if (shouldExpand) {
          nextSet.add(summaryType);
        } else {
          nextSet.delete(summaryType);
        }

        return { ...prev, [key]: nextSet };
      });
    },
    []
  );

  // 비디오별 요약 내용 맵 생성
  const getSummaryContentsForVideo = useCallback(
    (
      videoIndex: number
    ): Partial<Record<keyof VideoStatus["summaries"], string | null>> => {
      const processor = processorRefs.current.get(videoIndex);
      if (!processor) {
        return {};
      }

      const summaryTypes: Array<keyof VideoStatus["summaries"]> = [
        "summaryQnA",
        "summaryArticle",
        "summary3line",
        "summaryOneline",
        "summaryVideoTagCategories",
        "summaryVideoTagRoles",
      ];

      const contents: Partial<
        Record<keyof VideoStatus["summaries"], string | null>
      > = {};

      for (const type of summaryTypes) {
        contents[type] = processor.getSummaryContent(type);
      }

      return contents;
    },
    []
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>콘텐츠 추가/변경</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* 비디오 개수 및 처리 모드 설정 */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="video-count" className="text-sm">
                  비디오 개수:
                </Label>
                <input
                  id="video-count"
                  type="number"
                  min="1"
                  max="10"
                  value={videoCount}
                  onChange={(e) => {
                    const count = Math.max(
                      1,
                      Math.min(10, Number.parseInt(e.target.value, 10) || 1)
                    );
                    setVideoCount(count);
                  }}
                  disabled={isProcessing}
                  className="w-16 px-2 py-1 text-sm border rounded"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="processing-mode"
                  className="text-sm cursor-pointer"
                >
                  순차 처리
                </Label>
                <Switch
                  id="processing-mode"
                  checked={isSequentialMode}
                  onCheckedChange={setIsSequentialMode}
                  disabled={isProcessing}
                />
              </div>
            </div>
          </div>

          {/* 동적 비디오 입력 필드 */}
          {Array.from({ length: videoCount }, (_, i) => {
            const videoId = formData[`videoId${i + 1}`] || "";
            return (
              <ContentInputField
                key={`video-${i}-${videoId || "empty"}`}
                label={`콘텐츠 ${i + 1}`}
                value={videoId}
                onChange={(value) =>
                  setFormData({ ...formData, [`videoId${i + 1}`]: value })
                }
                disabled={isProcessing}
              />
            );
          })}

          {!allFilled && !isProcessing && (
            <p className="text-sm text-muted-foreground">
              * 모든 콘텐츠를 등록해야 저장할 수 있습니다.
            </p>
          )}

          {/* 진행 상태 표시 */}
          {isProcessing && (
            <div className="space-y-4 mt-6 border-t pt-4">
              <h3 className="text-sm font-semibold">처리 진행 상황</h3>
              {videoStatuses.slice(0, videoCount).map((status, index) => {
                const key = `video-${index}`;
                const expandedSet =
                  expandedSummaries[key] ||
                  new Set<keyof VideoStatus["summaries"]>();
                const isCurrentlyProcessing = processingVideoIds.includes(
                  status.videoId || ""
                );

                return (
                  <div key={key}>
                    {/* VideoProcessor 컴포넌트 (보이지 않음) */}
                    {isCurrentlyProcessing && status.videoId && (
                      <VideoProcessor
                        key={`processor-${index}-${status.videoId}`}
                        ref={(ref) => {
                          if (ref) {
                            processorRefs.current.set(index, ref);
                          } else {
                            processorRefs.current.delete(index);
                          }
                        }}
                        videoIndex={index}
                        videoId={status.videoId}
                        onStatusUpdate={handleVideoStatusUpdate(index)}
                        onComplete={handleVideoComplete(index)}
                        onError={handleVideoError(index)}
                      />
                    )}
                    {/* 상태 표시 컴포넌트 */}
                    <VideoProcessingStatus
                      videoIndex={index}
                      status={status}
                      isCurrentlyProcessing={isCurrentlyProcessing}
                      summaryContents={getSummaryContentsForVideo(index)}
                      expandedSummaries={expandedSet}
                      onToggleExpanded={(summaryType, open) =>
                        toggleSummaryExpanded(index, summaryType, open)
                      }
                      onRestart={handleVideoRestart(index)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isProcessing}
          >
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={!allFilled || isProcessing}>
            {isProcessing ? "처리 중..." : "저장"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
