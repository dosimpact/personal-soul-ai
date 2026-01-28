// API 응답 메시지
export const API_MESSAGES = {
  INVALID_YOUTUBE_URL: "Invalid YouTube URL",
  PROCESS_FAILED: "Failed to process YouTube URL",
} as const;

// API 설정
export const API_CONFIG = {
  MOCK_DELAY: 1500, // 모킹 API 딜레이 (ms)
} as const;

// YouTube URL 검증 패턴
export const YOUTUBE_URL_PATTERNS = ["youtube.com/watch", "youtu.be/"] as const;
