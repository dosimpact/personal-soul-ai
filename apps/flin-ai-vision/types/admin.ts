// Admin 공통 타입 정의

// API 응답 기본 타입
export interface AdminApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

// AI Service 관련 타입
export interface AiServiceStatus {
  status: "connected" | "disconnected";
  message: string;
  timestamp: string;
}

// 네비게이션 메뉴 타입
export interface AdminMenuItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  children?: AdminMenuItem[];
}

export interface AdminMenuSection {
  id: string;
  title: string;
  items: AdminMenuItem[];
}

// 데이터 그리드 관련 타입
export interface AdminDataGridProps<T = Record<string, unknown>> {
  rows: T[] | T | { items?: T[]; data?: T[]; results?: T[]; list?: T[]; rows?: T[] };
  height?: number;
  columnDefs?: import("ag-grid-community").ColDef[];
  loading?: boolean;
  error?: string | null;
}

// API 요청 기본 타입
export interface AdminApiRequest {
  path: string;
  query?: Record<string, string | number | boolean | undefined | null>;
  baseUrlOverride?: string | null;
}

// 환경변수 타입
export interface AdminConfig {
  apiBaseUrl: string;
  features: {
    aiService: boolean;
    ytCollector: boolean;
    ytSummarizer: boolean;
    classification: boolean;
  };
}
