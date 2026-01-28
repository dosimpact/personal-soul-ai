"use server";
import "server-only";
import { flinOvermindClient } from "@/lib/flin-overmind/endpoint";

// YouTube 비디오 정보 조회 액션 (youtube-video-info 엔드포인트)
export interface YoutubeVideoInfoResponse {
  rawVideoInfo: unknown;
  databaseYoutubeVideoInfo: {
    video_id: string;
    title: string;
    title_ko_kr?: string | null;
    url: string;
    description: string;
    upload_date: string;
    duration: number;
    view_count: number;
    channel_url: string;
    channel: string;
    channel_id: string;
    channel_follower_count: number;
    uploader_url: string;
  };
}

export type YoutubeVideoInfo =
  YoutubeVideoInfoResponse["databaseYoutubeVideoInfo"];

export async function getYoutubeVideoInfo(
  videoId: string
): Promise<YoutubeVideoInfo> {
  if (!videoId || videoId.trim() === "") {
    throw new Error("비디오 ID는 필수입니다.");
  }

  const response = await flinOvermindClient.get<YoutubeVideoInfoResponse>(
    `/youtube-video-info/${videoId}`
  );

  return response.data.databaseYoutubeVideoInfo;
}

// YouTube 비디오 정보 목록 조회 액션 (youtube-video-info 엔드포인트 - POST)
export type YoutubeVideoInfoListItem = YoutubeVideoInfo;

export async function getYoutubeVideoInfoList(
  videoIds: string[]
): Promise<YoutubeVideoInfoListItem[]> {
  if (!videoIds || videoIds.length === 0) {
    throw new Error("비디오 ID 목록은 필수입니다.");
  }

  const response = await flinOvermindClient.post<YoutubeVideoInfoListItem[]>(
    "/youtube-video-info/search",
    { videoIds }
  );

  return response.data;
}

// YouTube 비디오 정보 업데이트/삽입 액션 (youtube-video-info upsert 엔드포인트)
export interface UpsertYoutubeVideoInfoRequest {
  // 비디오 기본 정보
  title?: string;
  url?: string;
  description?: string;
  upload_date?: string;
  duration?: number;
  view_count?: number;

  // 채널 정보
  channel_url?: string;
  channel?: string;
  channel_id?: string;
  channel_follower_count?: number;
  uploader_url?: string;

  // 스크립트 수집 관련
  script_collected?: boolean;
  script_collection_success?: boolean;
  script_collection_failure_reason?: string | null;
  last_script_collection_attempt?: string;
  version?: number;
  script_collection_try_count?: number | null;

  // 번역 제목
  title_ko_kr?: string | null;

  // 기타 필드
  [key: string]: unknown;
}

export interface UpsertYoutubeVideoInfoResponse {
  id: number;
  created_at: string;
  updated_at: string;
  video_id: string;
  title: string;
  url: string;
  description: string;
  upload_date: string;
  duration: number;
  view_count: number;
  channel_url: string;
  channel: string;
  channel_id: string;
  channel_follower_count: number;
  uploader_url: string;
  script_collected: boolean;
  script_collection_success: boolean;
  script_collection_failure_reason: string | null;
  last_script_collection_attempt: string;
  version: number;
  script_collection_try_count: number | null;
  title_ko_kr: string | null;
}

export async function upsertYoutubeVideoInfo(
  videoId: string,
  updateData: UpsertYoutubeVideoInfoRequest
): Promise<UpsertYoutubeVideoInfoResponse> {
  if (!videoId || videoId.trim() === "") {
    throw new Error("비디오 ID는 필수입니다.");
  }

  const response =
    await flinOvermindClient.patch<UpsertYoutubeVideoInfoResponse>(
      `/youtube-video-info/${videoId}/upsert`,
      updateData
    );

  return response.data;
}
