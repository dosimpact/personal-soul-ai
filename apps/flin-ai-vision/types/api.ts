// API 요청/응답 타입
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

// YouTube API 관련 타입
export interface YtSummaryRequest {
  url: string;
}

export interface YtSummaryResponse extends ApiResponse {
  videoInfo?: {
    title: string;
    thumbnail: string;
    duration: string;
    channelName: string;
  };
  transcript?: string;
  threeSummary?: string;
  informationSummary?: string;
  generalSummary?: string;
}
