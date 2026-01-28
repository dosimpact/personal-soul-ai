/**
 * 직무 옵션 상수 배열 (단순화)
 */
export const JOB_OPTIONS: string[] = [
  "프론트엔드 개발자",
  "백엔드 개발자",
  "QA",
  "AI 엔지니어",
  "모바일 앱 개발자",
  "보안",
  "데이터 사이언티스트",
  "프로덕트 디자이너",
  "BX 디자이너",
  "콘텐츠 디자이너",
  "영상 디자이너",
  "UI/UX 디자이너",
  "PO",
  "서비스 기획자",
  "PM",
  "UX 라이터",
  "UX 리서처",
  "기타 IT직군",
  "학생",
];

/**
 * 직무 카테고리별 분류 (UI 표시용)
 */
export interface JobCategory {
  id: string;
  name: string;
  jobs: string[];
}

/**
 * 직무 카테고리 분류
 */
export const JOB_CATEGORIES: JobCategory[] = [
  {
    id: "development",
    name: "개발",
    jobs: [
      "프론트엔드 개발자",
      "백엔드 개발자",
      "QA",
      "AI 엔지니어",
      "모바일 앱 개발자",
      "보안",
      "데이터 사이언티스트",
    ],
  },
  {
    id: "design",
    name: "디자인",
    jobs: [
      "프로덕트 디자이너",
      "BX 디자이너",
      "콘텐츠 디자이너",
      "영상 디자이너",
      "UI/UX 디자이너",
    ],
  },
  {
    id: "planning",
    name: "기획",
    jobs: ["PO", "서비스 기획자", "PM", "UX 라이터", "UX 리서처"],
  },
  {
    id: "other",
    name: "기타",
    jobs: ["기타 IT직군", "학생"],
  },
];

/**
 * 직무 선택 결과
 */
export interface JobSelectionResult {
  selectedJob: string;
  isValid: boolean;
}

/**
 * 직무 검증 결과
 */
export interface JobValidationResult {
  isValid: boolean;
  error?: string;
}
