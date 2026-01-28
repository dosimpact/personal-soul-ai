// 공통 응답 타입
export interface BaseResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// API 상태 응답 타입
export interface ServiceStatus {
  healthy: boolean;
  services: Record<string, boolean>;
  details?: Record<string, unknown>;
}

// 페이지네이션 응답 타입
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 에러 코드 타입
export type ErrorCode =
  | "REQUIRED_FIELDS_MISSING"
  | "INVALID_FORMAT"
  | "API_ERROR"
  | "NETWORK_ERROR"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "VIDEO_ID_REQUIRED"
  | "VIDEO_IDS_REQUIRED"
  | "COLLECTION_NAME_AND_QUERY_VECTOR_REQUIRED"
  | "INVALID_QUERY_VECTOR_FORMAT"
  | "INVALID_FILTER_FORMAT"
  | "ID_VECTOR_AND_PAYLOAD_REQUIRED"
  | "INVALID_VECTOR_FORMAT"
  | "INVALID_PAYLOAD_FORMAT"
  | "TEXT_REQUIRED"
  | "MODEL_AND_PROMPT_REQUIRED"
  | "INVALID_METADATA_FORMAT"
  | "NOTION_API_KEY_REQUIRED"
  | "INVALID_PROPERTIES_FORMAT"
  | "INVALID_TAGS_FORMAT"
  | "GHOST_API_KEY_AND_URL_REQUIRED"
  | "INVALID_AUTHORS_FORMAT"
  | "ACCESS_TOKEN_REQUIRED"
  | "THREAD_ID_AND_ACCESS_TOKEN_REQUIRED"
  | "ACCESS_TOKEN_AND_CONTENT_REQUIRED";
