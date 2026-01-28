/**
 * API 엔드포인트 상수
 * 환경별로 다른 API 서버 주소를 사용할 수 있도록 설정
 */

export const API_ENDPOINTS = {
  // YouTube Script Downloader API (별도 배포된 서버)
  YOUTUBE_SCRIPT_V2:
    process.env.NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL ||
    "http://localhost:4000",

  // Summary API (별도 배포된 서버)
  SUMMARY: process.env.NEXT_PUBLIC_SUMMARY_API_URL || "http://localhost:4000",
} as const;

/**
 * 환경별 API 엔드포인트 설정
 */
export const getApiEndpoints = () => {
  const env = process.env.NODE_ENV;

  switch (env) {
    case "production":
      return {
        YOUTUBE_SCRIPT_V2:
          process.env.NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL ||
          "https://api.example.com",
        SUMMARY:
          process.env.NEXT_PUBLIC_SUMMARY_API_URL || "https://api.example.com",
      };
    case "staging":
      return {
        YOUTUBE_SCRIPT_V2:
          process.env.NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL ||
          "https://staging-api.example.com",
        SUMMARY:
          process.env.NEXT_PUBLIC_SUMMARY_API_URL ||
          "https://staging-api.example.com",
      };
    default: // development
      return {
        YOUTUBE_SCRIPT_V2:
          process.env.NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL ||
          "http://localhost:4000",
        SUMMARY:
          process.env.NEXT_PUBLIC_SUMMARY_API_URL || "http://localhost:4000",
      };
  }
};

/**
 * API URL 생성 헬퍼 함수
 */
export const createApiUrl = (endpoint: string, path: string) => {
  return `${endpoint}${path}`;
};
