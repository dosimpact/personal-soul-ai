/**
 * YouTube URL에서 video ID를 추출하는 유틸리티 함수들
 */

/**
 * YouTube URL에서 video ID를 추출합니다.
 *
 * 지원하는 URL 패턴:
 * - https://www.youtube.com/watch?v=yxDTbFZbmLg
 * - https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-
 *
 * @param url YouTube URL
 * @returns video ID 또는 빈 문자열
 */
export function getVideoIdFromUrl(url: string): string {
  if (!url || typeof url !== "string") {
    return "";
  }

  // 정규식 패턴들
  const patterns = [
    // https://www.youtube.com/watch?v=VIDEO_ID
    /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    // https://youtu.be/VIDEO_ID
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    // https://www.youtube.com/shorts/VIDEO_ID
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return "";
}

/**
 * URL이 유효한 YouTube URL인지 확인합니다.
 *
 * @param url 확인할 URL
 * @returns 유효한 YouTube URL인지 여부
 */
export function isValidYoutubeUrl(url: string): boolean {
  return getVideoIdFromUrl(url) !== "";
}

/**
 * YouTube URL을 정규화합니다.
 *
 * @param url YouTube URL
 * @returns 정규화된 YouTube URL 또는 빈 문자열
 */
export function normalizeYoutubeUrl(url: string): string {
  const videoId = getVideoIdFromUrl(url);
  if (!videoId) {
    return "";
  }

  return `https://www.youtube.com/watch?v=${videoId}`;
}

/**
 * YouTube URL에서 쿼리 파라미터를 제거하고 video ID만 추출합니다.
 *
 * @param url YouTube URL
 * @returns video ID만 포함된 정규화된 URL
 */
export function getCleanYoutubeUrl(url: string): string {
  const videoId = getVideoIdFromUrl(url);
  if (!videoId) {
    return "";
  }

  return `https://www.youtube.com/watch?v=${videoId}`;
}

/**
 * YouTube 비디오 ID의 유효성을 검사합니다.
 * YouTube 비디오 ID는 11자리 영숫자, 하이픈, 언더스코어로 구성됩니다.
 *
 * @param videoId YouTube 비디오 ID
 * @returns 유효한 비디오 ID인지 여부
 */
export function isValidVideoId(videoId: string): boolean {
  if (!videoId || typeof videoId !== "string") {
    return false;
  }
  // YouTube 비디오 ID는 11자리 영숫자, 하이픈, 언더스코어
  return /^[a-zA-Z0-9_-]{11}$/.test(videoId);
}

/**
 * YouTube URL에서 비디오 ID를 추출합니다.
 * (getVideoIdFromUrl의 별칭이지만 null을 반환하는 버전)
 *
 * @param url YouTube URL
 * @returns 비디오 ID 또는 null
 */
export function extractVideoIdFromUrl(url: string): string | null {
  const videoId = getVideoIdFromUrl(url);
  return videoId || null;
}

/**
 * VTT 파일에서 텍스트만 추출하는 함수
 * VTT (WebVTT) 형식의 자막 파일에서 타임스탬프, 큐 번호 등을 제거하고 순수 텍스트만 반환합니다.
 *
 * @param vttContent VTT 파일 내용
 * @returns 추출된 텍스트
 */
export function extractTextFromVTT(vttContent: string): string {
  if (!vttContent || typeof vttContent !== "string") {
    return "";
  }

  // VTT 헤더 제거
  const withoutHeader = vttContent.replace(/^WEBVTT.*?\n\n/s, "");

  // 텍스트 라인만 추출 (타임스탬프 라인과 빈 줄 제외)
  const textOnly = withoutHeader
    .split("\n")
    .filter((line) => {
      // 타임스탬프 라인 제외 (00:00:00.000 --> 00:00:00.000 형식)
      const isTimestamp =
        /^\d{2}:\d{2}:\d{2}\.\d{3} --> \d{2}:\d{2}:\d{2}\.\d{3}/.test(line);
      // 숫자만 있는 줄(큐 번호) 제외
      const isQueueNumber = /^\d+$/.test(line.trim());
      // 빈 줄 제외
      const isEmpty = line.trim() === "";

      return !isTimestamp && !isQueueNumber && !isEmpty;
    })
    .join(" ")
    .replace(/<\/?[^>]+(>|$)/g, ""); // HTML 태그 제거

  return textOnly;
}
