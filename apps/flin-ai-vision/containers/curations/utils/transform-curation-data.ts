import type { CurationEntity } from "@/lib/supabase/types/entity";
import type { CurationVideo } from "../elements/curation-list";
import type { CurationData } from "../widgets/mock-curation-data";
import type { YoutubeVideoInfo } from "@/actions/flin-overmind/youtube-collector-v2.action";
import type { SummaryData } from "@/actions/flin-overmind/youtube-summarizer-v2.action";
import { getYouTubeThumbnailUrls } from "@/components/utils/youtube";

/**
 * duration을 초 단위에서 "MM:SS" 형식으로 변환
 */
function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

/**
 * 숫자를 한국어 형식으로 변환 (예: "구독자 100만명", "조회수 38만회")
 */
function formatCountWithKoreanUnit(
  count: number,
  label: "구독자" | "조회수"
): string {
  if (count >= 1_000_000_000) {
    const billions = (count / 1_000_000_000).toFixed(1);
    return `${label} ${billions}억명`;
  }
  if (count >= 10_000) {
    const man = Math.floor(count / 10_000);
    return `${label} ${man}만명`;
  }
  if (count >= 1_000) {
    const cheon = Math.floor(count / 1_000);
    return `${label} ${cheon}천명`;
  }
  return `${label} ${count}명`;
}

/**
 * YouTube 비디오 정보와 요약 정보를 CurationVideo 형식으로 변환
 */
export function transformVideoToCurationVideo(
  videoId: string,
  videoInfo: YoutubeVideoInfo | null,
  summary: SummaryData | null
): CurationVideo | null {
  if (!videoInfo) {
    return null;
  }

  // 썸네일 URL 생성 (fallback 포함)
  const [thumbnailUrl, thumbnailUrlFallback] = getYouTubeThumbnailUrls(videoId);

  // duration 포맷팅
  const duration = formatDuration(videoInfo.duration);

  // 구독자 수 포맷팅
  const subscriberCount = formatCountWithKoreanUnit(
    videoInfo.channel_follower_count,
    "구독자"
  );

  // 조회수 포맷팅
  const viewCount = formatCountWithKoreanUnit(
    typeof videoInfo.view_count === "string"
      ? Number.parseInt(videoInfo.view_count, 10)
      : videoInfo.view_count,
    "조회수"
  );

  // title_ko_kr을 먼저 확인하고 없으면 title 사용
  const displayTitle = videoInfo.title_ko_kr || videoInfo.title;

  return {
    id: videoId,
    thumbnailUrl,
    thumbnailUrlFallback,
    duration,
    title: displayTitle,
    creator: videoInfo.channel,
    subscriberCount,
    viewCount,
    summary, // 요약 정보 포함
    // badge는 나중에 필요시 추가 가능
  };
}

/**
 * 큐레이션 엔티티의 video_ids를 파싱하여 비디오 ID 배열 반환
 */
export function parseVideoIds(curation: CurationEntity): string[] {
  try {
    if (!curation.video_ids) {
      return [];
    }

    // video_ids가 JSON 문자열인 경우 파싱
    if (typeof curation.video_ids === "string") {
      const parsed = JSON.parse(curation.video_ids) as string[];
      return Array.isArray(parsed) ? parsed : [];
    }

    // 이미 배열인 경우
    if (Array.isArray(curation.video_ids)) {
      // Json 타입이므로 string[]로 타입 가드
      return curation.video_ids.filter(
        (id): id is string => typeof id === "string"
      );
    }

    return [];
  } catch (error) {
    console.error("video_ids 파싱 오류:", error);
    return [];
  }
}

/**
 * 큐레이션 배열에서 모든 고유한 비디오 ID를 수집하여 배열로 반환
 */
export function collectAllVideoIds(curations: CurationEntity[]): string[] {
  const allVideoIds = new Set<string>();
  for (const curation of curations) {
    const ids = parseVideoIds(curation);
    for (const id of ids) {
      allVideoIds.add(id);
    }
  }
  return Array.from(allVideoIds);
}

/**
 * 비디오 쿼리 결과 타입
 */
type VideoQueryResult = {
  data?: YoutubeVideoInfo;
};

/**
 * 요약 쿼리 결과 타입
 */
type SummaryQueryResult = {
  data?: {
    success: boolean;
    data?: SummaryData[];
  };
};

/**
 * 비디오 데이터 맵 타입
 */
export type VideosDataMap = Map<
  string,
  {
    videoInfo: YoutubeVideoInfo | null;
    summary: SummaryData | null;
  }
>;

/**
 * 비디오 쿼리 결과와 요약 쿼리 결과를 조합하여 비디오 데이터 맵 생성
 */
export function createVideosDataMap(
  videoIds: string[],
  videoQueries: VideoQueryResult[],
  summaryQueries: SummaryQueryResult[]
): VideosDataMap {
  const map = new Map<
    string,
    {
      videoInfo: YoutubeVideoInfo | null;
      summary: SummaryData | null;
    }
  >();

  for (let index = 0; index < videoIds.length; index++) {
    const videoId = videoIds[index];
    const videoQuery = videoQueries[index];
    const summaryQuery = summaryQueries[index];

    const videoInfo = videoQuery.data ?? null;

    const summary: SummaryData | null =
      summaryQuery.data?.success &&
      summaryQuery.data.data &&
      summaryQuery.data.data.length > 0
        ? summaryQuery.data.data[0]
        : null;

    map.set(videoId, { videoInfo, summary });
  }

  return map;
}

/**
 * 큐레이션 데이터를 CurationData 형식으로 변환
 * 비디오 정보와 요약 정보를 조합하여 완전한 큐레이션 데이터 생성
 */
export function transformCurationToCurationData(
  curation: CurationEntity,
  videosMap: VideosDataMap
): CurationData {
  const videoIds = parseVideoIds(curation);

  const curationVideos: CurationVideo[] = videoIds
    .map((videoId) => {
      const videoData = videosMap.get(videoId);
      if (!videoData) {
        return null;
      }

      return transformVideoToCurationVideo(
        videoId,
        videoData.videoInfo,
        videoData.summary
      );
    })
    .filter((video): video is CurationVideo => video !== null);

  return {
    id: curation.id,
    title: curation.title,
    subtitle: curation.subtitle || "",
    videos: curationVideos,
  };
}

/**
 * 큐레이션 배열을 CurationData 배열로 변환
 * 로딩 상태나 빈 배열인 경우 빈 배열 반환
 * 비디오가 있는 큐레이션만 필터링하여 반환
 */
export function transformCurationsToCurationDataList(
  curations: CurationEntity[],
  videosMap: VideosDataMap
): CurationData[] {
  if (curations.length === 0) {
    return [];
  }

  return curations
    .map((curation) => transformCurationToCurationData(curation, videosMap))
    .filter((data) => data.videos.length > 0); // 비디오가 있는 큐레이션만 표시
}
