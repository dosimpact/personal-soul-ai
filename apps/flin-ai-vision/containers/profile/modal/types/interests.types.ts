/**
 * 관심사 옵션 상수 배열 (단순화)
 */
export const INTEREST_OPTIONS: string[] = [
  "개발",
  "엔지니어링",
  "제품관리",
  "디자인",
  "산업동향",
  "컨퍼런스",
  "오픈소스",
  "마케팅",
  "비즈니스",
  "AI트렌드",
  "AI활용",
  "데이터",
  "보안",
  "정책/규제/윤리",
];

/**
 * 관심사 선택 제한
 */
export const INTEREST_SELECTION_LIMITS = {
  MIN: 3,
  MAX: 6,
} as const;

/**
 * 관심사 선택 결과
 */
export interface InterestSelectionResult {
  selectedInterests: string[];
  isValid: boolean;
  error?: string;
}

/**
 * 관심사 검증 결과
 */
export interface InterestValidationResult {
  isValid: boolean;
  error?: string;
  selectedCount: number;
}

/**
 * 관심사 그리드 레이아웃 설정
 */
export const INTEREST_GRID_CONFIG = {
  COLUMNS: 4,
  GAP: "gap-2",
  ITEM_CLASS: "px-3 py-2 rounded-full border transition-colors",
  SELECTED_CLASS: "bg-purple-600 text-white border-purple-600",
  UNSELECTED_CLASS:
    "bg-white text-gray-700 border-gray-300 hover:border-purple-400",
} as const;
