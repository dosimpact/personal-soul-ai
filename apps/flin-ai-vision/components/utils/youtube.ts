import { YOUTUBE_URL_PATTERNS } from "@/lib/constants/api";

import { z } from "zod";
import { hasAtLeastOneKoreanCharacter } from "./string.utils";

/**
 * YouTube URL 유효성 검증을 위한 Zod 스키마
 */
export const youtubeUrlSchema = z
  .string()
  .refine(
    (url) => YOUTUBE_URL_PATTERNS.some((pattern) => url.includes(pattern)),
    {
      message: "유효한 YouTube URL이 아닙니다",
    }
  );

/**
 * YouTube URL 유효성 검증
 */
export function isValidYouTubeUrl(url: string): boolean {
  return extractVideoId(url) !== null;
}

/**
 * YouTube 비디오 ID 추출
 */
export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}`;
}

/**
 * YouTube 썸네일 URL 생성 (fallback 포함)
 * 1순위: maxresdefault.jpg (최고 해상도 1280x720, 모든 비디오에 없을 수 있음)
 * 2순위: hqdefault.jpg (고품질 480x360, 거의 항상 존재)
 *
 * @param videoId YouTube 비디오 ID
 * @returns 썸네일 URL 배열 [1순위, 2순위]
 */
export function getYouTubeThumbnailUrls(videoId: string): [string, string] {
  const baseUrl = `https://img.youtube.com/vi/${videoId}`;
  return [
    `${baseUrl}/maxresdefault.jpg`, // 1순위
    `${baseUrl}/hqdefault.jpg`, // 2순위 (fallback)
  ];
}

/**
 * YouTube 썸네일 URL 생성 (기본값: maxresdefault.jpg)
 * @deprecated getYouTubeThumbnailUrls를 사용하세요 (fallback 지원)
 */
export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export function getVideoTitle(originalTitle: string, koTitle: string): string {
  if (koTitle && !hasAtLeastOneKoreanCharacter(originalTitle)) {
    return koTitle;
  }

  return originalTitle || "";
}
