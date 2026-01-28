import {
  INTEREST_OPTIONS,
  INTEREST_SELECTION_LIMITS,
  INTEREST_GRID_CONFIG,
} from "../types/interests.types";

/**
 * 관심사 검증 로직
 */
export function validateInterestSelection(selectedInterests: string[]): {
  isValid: boolean;
  error?: string;
  selectedCount: number;
} {
  const selectedCount = selectedInterests.length;

  if (selectedCount < INTEREST_SELECTION_LIMITS.MIN) {
    return {
      isValid: false,
      error: `최소 ${INTEREST_SELECTION_LIMITS.MIN}개를 선택해주세요`,
      selectedCount,
    };
  }

  if (selectedCount > INTEREST_SELECTION_LIMITS.MAX) {
    return {
      isValid: false,
      error: `최대 ${INTEREST_SELECTION_LIMITS.MAX}개까지 선택할 수 있습니다`,
      selectedCount,
    };
  }

  return {
    isValid: true,
    selectedCount,
  };
}

/**
 * 관심사 토글 로직
 */
export function toggleInterest(
  currentSelection: string[],
  interest: string
): string[] {
  if (currentSelection.includes(interest)) {
    return currentSelection.filter((item) => item !== interest);
  }
  // 최대 개수 체크
  if (currentSelection.length >= INTEREST_SELECTION_LIMITS.MAX) {
    return currentSelection; // 변경하지 않음
  }
  return [...currentSelection, interest];
}

/**
 * 관심사가 유효한 옵션인지 확인
 */
export function isValidInterestOption(interest: string): boolean {
  return INTEREST_OPTIONS.includes(interest);
}

/**
 * 모든 관심사 옵션 가져오기
 */
export function getAllInterestOptions(): string[] {
  return INTEREST_OPTIONS;
}

/**
 * 관심사 그리드 레이아웃 계산
 */
export function calculateInterestGridLayout(): {
  rows: string[][];
  totalRows: number;
  gridCols: string;
} {
  const totalOptions = INTEREST_OPTIONS.length;
  const cols = INTEREST_GRID_CONFIG.COLUMNS;
  const rows: string[][] = [];

  for (let i = 0; i < totalOptions; i += cols) {
    rows.push(INTEREST_OPTIONS.slice(i, i + cols));
  }

  return {
    rows,
    totalRows: rows.length,
    gridCols: `grid-cols-${cols}`,
  };
}

/**
 * 관심사 검색 기능
 */
export function searchInterests(query: string): string[] {
  if (!query || query.trim().length === 0) {
    return INTEREST_OPTIONS;
  }

  const normalizedQuery = query.toLowerCase().trim();

  return INTEREST_OPTIONS.filter((interest) =>
    interest.toLowerCase().includes(normalizedQuery)
  );
}

/**
 * 관심사 선택 상태 스타일 계산
 */
export function getInterestItemStyle(
  interest: string,
  selectedInterests: string[]
): {
  className: string;
  isSelected: boolean;
} {
  const isSelected = selectedInterests.includes(interest);

  const baseClass = INTEREST_GRID_CONFIG.ITEM_CLASS;
  const selectedClass = INTEREST_GRID_CONFIG.SELECTED_CLASS;
  const unselectedClass = INTEREST_GRID_CONFIG.UNSELECTED_CLASS;

  return {
    className: `${baseClass} ${isSelected ? selectedClass : unselectedClass}`,
    isSelected,
  };
}

/**
 * 관심사 선택 개수 표시 텍스트
 */
export function getSelectionCountText(selectedCount: number): string {
  if (selectedCount === 0) {
    return `${INTEREST_SELECTION_LIMITS.MIN}~${INTEREST_SELECTION_LIMITS.MAX}개 선택해주세요`;
  }

  if (selectedCount < INTEREST_SELECTION_LIMITS.MIN) {
    return `${selectedCount}/${INTEREST_SELECTION_LIMITS.MIN}개 (최소 ${INTEREST_SELECTION_LIMITS.MIN}개 필요)`;
  }

  if (selectedCount > INTEREST_SELECTION_LIMITS.MAX) {
    return `${selectedCount}/${INTEREST_SELECTION_LIMITS.MAX}개 (최대 ${INTEREST_SELECTION_LIMITS.MAX}개까지)`;
  }

  return `${selectedCount}/${INTEREST_SELECTION_LIMITS.MAX}개 선택됨`;
}

/**
 * 관심사 선택 헬퍼 생성
 */
export function createInterestSelectionHelper() {
  let selectedInterests: string[] = [];

  return {
    selectInterest: (interest: string) => {
      selectedInterests = toggleInterest(selectedInterests, interest);
    },

    getSelectedInterests: () => [...selectedInterests],

    clearSelection: () => {
      selectedInterests = [];
    },

    setSelection: (interests: string[]) => {
      const validInterests = interests.filter(isValidInterestOption);
      if (validInterests.length <= INTEREST_SELECTION_LIMITS.MAX) {
        selectedInterests = validInterests;
      }
    },

    isValid: () => {
      const validation = validateInterestSelection(selectedInterests);
      return validation.isValid;
    },

    getValidation: () => validateInterestSelection(selectedInterests),
  };
}
