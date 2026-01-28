import type { VideoStatus, SummaryStatus, ScriptStatus, TitleTranslationStatus } from "../types";

/**
 * 비디오 상태가 완료되었는지 확인
 */
export function isVideoCompleted(status: VideoStatus | null | undefined): boolean {
  if (!status || !status.videoId) return false;
  
  const allSummariesCompleted = Object.values(status.summaries).every(
    (s) => s === "completed" || s === "error"
  );
  
  return allSummariesCompleted && status.scriptStatus === "collected";
}

/**
 * 초기 비디오 상태 생성
 */
export function createInitialVideoStatus(): VideoStatus {
  return {
    videoId: null,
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
}

/**
 * 상태 라벨 가져오기
 */
export function getStatusLabel(status: SummaryStatus | ScriptStatus | TitleTranslationStatus): string {
  switch (status) {
    case "pending":
      return "대기 중";
    case "processing":
    case "collecting":
    case "checking":
    case "translating":
      return "처리 중";
    case "completed":
    case "collected":
      return "완료";
    case "skipped":
      return "건너뜀";
    case "error":
      return "오류";
    case "idle":
      return "대기";
    default:
      return "";
  }
}

/**
 * 상태 색상 가져오기
 */
export function getStatusColor(status: SummaryStatus | ScriptStatus | TitleTranslationStatus): string {
  switch (status) {
    case "pending":
    case "idle":
      return "text-muted-foreground";
    case "processing":
    case "collecting":
    case "checking":
    case "translating":
      return "text-blue-500";
    case "completed":
    case "collected":
      return "text-green-500";
    case "skipped":
      return "text-yellow-500";
    case "error":
      return "text-red-500";
    default:
      return "";
  }
}

