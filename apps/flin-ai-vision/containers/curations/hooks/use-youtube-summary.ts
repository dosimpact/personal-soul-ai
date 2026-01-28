import { useQuery } from "@tanstack/react-query";
import { getSummaryDataByVideoId } from "@/actions/flin-overmind/youtube-summarizer-v2.action";
import type { SummaryData } from "@/actions/flin-overmind/youtube-summarizer-v2.action";

/**
 * YouTube 비디오 요약 정보 조회 훅 (summaryOneline)
 */
export function useYoutubeSummary(videoId: string | null) {
  const {
    data,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["youtube-summary", videoId, "summaryOneline"],
    queryFn: () => {
      if (!videoId) {
        throw new Error("비디오 ID가 필요합니다");
      }
      return getSummaryDataByVideoId(videoId, "summaryOneline");
    },
    enabled: !!videoId,
    retry: 1,
    staleTime: 10 * 60 * 1000, // 10분
  });

  const summary =
    data?.success && data.data && data.data.length > 0
      ? data.data[0]
      : null;

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "요약 정보 로드 중 오류가 발생했습니다"
    : data && !data.success
      ? data.message
      : null;

  return {
    summary,
    loading: isLoading,
    error,
    refetch,
  };
}

