"use client";

import { CurationSection } from "@/containers/curations/widgets/curation-section";
import {
  collectAllVideoIds,
  createVideosDataMap,
  transformCurationsToCurationDataList,
} from "@/containers/curations/utils/transform-curation-data";
import { useMemo } from "react";
import type { CurationData } from "@/containers/curations/widgets/mock-curation-data";
import { useQuery } from "@tanstack/react-query";
import {
  getYoutubeVideoInfoList,
  type YoutubeVideoInfo,
} from "@/actions/flin-overmind/youtube-collector-v2.action";
import {
  getSummaryDataListByFilter,
  type SummaryData,
} from "@/actions/flin-overmind/youtube-summarizer-v2.action";
import { toastWithAlertType } from "@/lib/constants/toast-alert-type.constant";
import { upsertCurationSnooze } from "@/actions/flin-ai-supabase/curation-snooze.action";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { CurationEntity } from "@/lib/supabase/types/entity";

export function CurationListClient({
  curations,
}: {
  curations: CurationEntity[];
}) {
  const queryClient = useQueryClient();
  const router = useRouter();

  // 모든 비디오 ID 수집
  const allVideoIds = useMemo(() => collectAllVideoIds(curations), [curations]);

  // 비디오 정보 목록을 한 번에 가져오기
  const videoInfoListQuery = useQuery({
    queryKey: ["youtube-video-info-list", allVideoIds.sort().join(",")],
    queryFn: async () => {
      if (allVideoIds.length === 0) return [];
      return getYoutubeVideoInfoList(allVideoIds);
    },
    enabled: allVideoIds.length > 0,
    staleTime: 10 * 60 * 1000, // 10분
  });

  // 비디오 정보를 Map으로 변환 (기존 createVideosDataMap과 호환)
  const videoInfoMap = useMemo(() => {
    const map = new Map<string, YoutubeVideoInfo>();
    if (videoInfoListQuery.data) {
      for (const videoInfo of videoInfoListQuery.data) {
        map.set(videoInfo.video_id, videoInfo);
        // 개별 캐시에도 저장 (기존 코드와의 호환성을 위해)
        queryClient.setQueryData(
          ["youtube-video-info", videoInfo.video_id],
          videoInfo
        );
      }
    }
    return map;
  }, [videoInfoListQuery.data, queryClient]);

  // 기존 useQueries 형태로 변환 (createVideosDataMap과 호환)
  const videoQueries = useMemo(() => {
    return allVideoIds.map((videoId) => ({
      data: videoInfoMap.get(videoId),
      isLoading: videoInfoListQuery.isLoading,
      error: videoInfoListQuery.error,
    }));
  }, [
    allVideoIds,
    videoInfoMap,
    videoInfoListQuery.isLoading,
    videoInfoListQuery.error,
  ]);

  // 요약 정보 목록을 한 번에 가져오기
  const summaryListQuery = useQuery({
    queryKey: [
      "youtube-summary-list",
      allVideoIds.sort().join(","),
      "summaryOneline",
    ],
    queryFn: async () => {
      if (allVideoIds.length === 0) {
        return { success: true, data: [] };
      }
      return getSummaryDataListByFilter({
        videoIds: allVideoIds,
        promptTypes: ["summaryOneline"],
      });
    },
    enabled: allVideoIds.length > 0,
    staleTime: 10 * 60 * 1000, // 10분
  });

  // 요약 정보를 Map으로 변환
  const summaryMap = useMemo(() => {
    const map = new Map<string, SummaryData>();
    if (summaryListQuery.data?.success && summaryListQuery.data.data) {
      for (const summary of summaryListQuery.data.data) {
        map.set(summary.video_id, summary);
        // 개별 캐시에도 저장 (기존 코드와의 호환성을 위해)
        queryClient.setQueryData(
          ["youtube-summary", summary.video_id, "summaryOneline"],
          {
            success: true,
            data: [summary],
          }
        );
      }
    }
    return map;
  }, [summaryListQuery.data, queryClient]);

  // 기존 useQueries 형태로 변환 (createVideosDataMap과 호환)
  const summaryQueries = useMemo(() => {
    return allVideoIds.map((videoId) => {
      const summary = summaryMap.get(videoId);
      return {
        data: summary
          ? {
              success: true,
              data: [summary],
            }
          : {
              success: true,
              data: [],
            },
      };
    });
  }, [allVideoIds, summaryMap]);

  // 비디오 데이터 맵 생성
  const videosDataMap = useMemo(
    () => createVideosDataMap(allVideoIds, videoQueries, summaryQueries),
    [allVideoIds, videoQueries, summaryQueries]
  );

  // 큐레이션 데이터 변환
  const curationDataList: CurationData[] = useMemo(
    () => transformCurationsToCurationDataList(curations, videosDataMap),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [curations, videosDataMap]
  );

  const handleQuickSummary = (videoId: string) => {
    console.log("간편 요약 클릭:", videoId);
    // TODO: 간편 요약 로직 구현
  };

  const handleSummarizeNow = (videoId: string) => {
    router.push(`/summary/video/${videoId}`);
  };

  // 큐레이션 스누즈 mutation
  const snoozeMutation = useMutation({
    mutationFn: async (curationId: string) => {
      return await upsertCurationSnooze(curationId);
    },
    onSuccess: () => {
      // 큐레이션 목록 캐시 무효화 (선택사항)
      queryClient.invalidateQueries({ queryKey: ["curations"] });
    },
    onError: (error) => {
      console.error("큐레이션 스누즈 실패:", error);
      toastWithAlertType("notInterested", { type: "error" });
    },
  });

  const handleNotInterested = async (curationId: string) => {
    toastWithAlertType("notInterested", { type: "success" });

    await snoozeMutation.mutateAsync(curationId);
  };

  return (
    <>
      {curationDataList.length > 0 && (
        <CurationSection
          curations={curationDataList}
          onQuickSummary={handleQuickSummary}
          onSummarizeNow={handleSummarizeNow}
          onNotInterested={handleNotInterested}
        />
      )}
    </>
  );
}
