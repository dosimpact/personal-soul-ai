import type { CurationEntity } from "@/lib/supabase/types/entity";

// 큐레이션 관련 타입
export type Curation = CurationEntity;

export interface CurationFormData {
  title: string;
  subtitle: string;
  priority: number;
  start_date?: string | null;
  end_date?: string | null;
}

export interface ContentFormData {
  videoId1: string;
  videoId2: string;
  videoId3: string;
}

// 모달 관련 타입
export interface CreateCurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (formData: CurationFormData) => void | Promise<void>;
}

export interface EditCurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  curation: Curation | null;
  onSuccess: (formData: CurationFormData) => void | Promise<void>;
}

export interface ManageContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  curation: Curation | null;
  onSuccess: (contentData: ContentFormData) => void | Promise<void>;
}

// 유효성 검증 결과
export interface ValidationResult {
  isValid: boolean;
  errors: {
    title?: string;
    subtitle?: string;
    priority?: string;
  };
}

export interface ContentValidationResult {
  isValid: boolean;
  errors: {
    videoId1?: string;
    videoId2?: string;
    videoId3?: string;
  };
}

// 비디오 처리 관련 타입
export type SummaryStatus = "pending" | "processing" | "completed" | "error";
export type ScriptStatus = "idle" | "collecting" | "collected" | "error";
export type TitleTranslationStatus = "pending" | "checking" | "translating" | "completed" | "skipped" | "error";

export interface VideoStatus {
  videoId: string | null;
  scriptStatus: ScriptStatus;
  titleTranslationStatus: TitleTranslationStatus;
  summaries: {
    summaryQnA: SummaryStatus;
    summaryArticle: SummaryStatus;
    summary3line: SummaryStatus;
    summaryOneline: SummaryStatus;
    summaryVideoTagCategories: SummaryStatus;
    summaryVideoTagRoles: SummaryStatus;
  };
}

export type SummaryType = keyof VideoStatus["summaries"];

export const SUMMARY_TYPES: SummaryType[] = [
  "summaryQnA",
  "summaryArticle",
  "summary3line",
  "summaryOneline",
  "summaryVideoTagCategories",
  "summaryVideoTagRoles",
] as const;

export const SUMMARY_LABELS: Record<SummaryType, string> = {
  summaryQnA: "QnA",
  summaryArticle: "아티클",
  summary3line: "3줄 요약",
  summaryOneline: "한 줄 요약",
  summaryVideoTagCategories: "태그 카테고리",
  summaryVideoTagRoles: "태그 역할",
};
