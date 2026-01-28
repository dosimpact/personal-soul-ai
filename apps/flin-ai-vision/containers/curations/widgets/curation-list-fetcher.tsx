import { getActiveCurations } from "@/actions/flin-ai-supabase/curation.action";
import { getQueryClient } from "@/lib/react-query/get-query-client";
import { collectAllVideoIds } from "../utils/transform-curation-data";
import {
  getSummaryDataListByFilter,
  getYoutubeVideoInfoList,
} from "@/actions/flin-overmind";
import type { CurationEntity } from "@/lib/supabase/types/entity";
import { CurationListClient } from "./curation-list-client";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

export async function CurationListFetcher() {
  const queryClient = getQueryClient();

  // 큐레이션 목록 prefetch
  // 개발 환경에서 React Strict Mode로 인해 2번 호출될 수 있지만,
  // React Query가 캐시를 확인하므로 실제 네트워크 요청은 1번만 발생합니다.
  await queryClient.prefetchQuery({
    queryKey: ["curations", "active"],
    queryFn: async () => getActiveCurations(),
  });

  const curations = queryClient.getQueryData([
    "curations",
    "active",
  ]) as CurationEntity[];

  // 모든 비디오 ID 수집
  const videoIdsArray = collectAllVideoIds(curations);

  // 비디오 정보 목록을 한 번에 prefetch
  if (videoIdsArray.length > 0) {
    const videoInfoList = await queryClient.fetchQuery({
      queryKey: ["youtube-video-info-list", videoIdsArray.sort().join(",")],
      queryFn: async () => getYoutubeVideoInfoList(videoIdsArray),
      staleTime: 10 * 60 * 1000, // 10분
    });

    // 각 비디오 정보를 개별 캐시에 저장 (기존 코드와의 호환성을 위해)
    for (const videoInfo of videoInfoList) {
      queryClient.setQueryData(
        ["youtube-video-info", videoInfo.video_id],
        videoInfo
      );
    }

    // 요약 정보 목록을 한 번에 prefetch
    const summaryResponse = await queryClient.fetchQuery({
      queryKey: [
        "youtube-summary-list",
        videoIdsArray.sort().join(","),
        "summaryOneline",
      ],
      queryFn: async () =>
        getSummaryDataListByFilter({
          videoIds: videoIdsArray,
          promptTypes: ["summaryOneline"],
        }),
      staleTime: 10 * 60 * 1000, // 10분
    });

    // 각 비디오 요약 정보를 개별 캐시에 저장 (기존 코드와의 호환성을 위해)
    if (summaryResponse.success && summaryResponse.data) {
      const summaryMap = new Map<string, (typeof summaryResponse.data)[0]>();
      for (const summary of summaryResponse.data) {
        summaryMap.set(summary.video_id, summary);
      }

      for (const videoId of videoIdsArray) {
        const summary = summaryMap.get(videoId);
        queryClient.setQueryData(
          ["youtube-summary", videoId, "summaryOneline"],
          summary
            ? {
                success: true,
                data: [summary],
              }
            : {
                success: true,
                data: [],
              }
        );
      }
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CurationListClient curations={curations} />
    </HydrationBoundary>
  );
}
