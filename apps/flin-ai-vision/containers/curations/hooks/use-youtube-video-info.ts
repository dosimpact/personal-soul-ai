import { useQuery } from "@tanstack/react-query";
import { getYoutubeVideoInfo, type YoutubeVideoInfo } from "@/actions/flin-overmind/youtube-collector-v2.action";

/**
 * YouTube 비디오 정보 조회 훅
 */
export function useYoutubeVideoInfo(videoId: string | null) {
  const {
    data: videoInfo,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["youtube-video-info", videoId],
    queryFn: () => {
      if (!videoId) {
        throw new Error("비디오 ID가 필요합니다");
      }
      return getYoutubeVideoInfo(videoId);
    },
    enabled: !!videoId,
    retry: 1,
    staleTime: 10 * 60 * 1000, // 10분
  });

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "비디오 정보 로드 중 오류가 발생했습니다"
    : null;

  return {
    videoInfo: videoInfo ?? null,
    loading: isLoading,
    error,
    refetch,
  };
}

