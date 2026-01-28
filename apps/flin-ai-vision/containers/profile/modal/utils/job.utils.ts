import { JOB_CATEGORIES, JOB_OPTIONS } from "../types/job.types";

/**
 * 직무 카테고리별 필터링
 */
export function getJobsByCategory(categoryId: string): string[] {
  const category = JOB_CATEGORIES.find((cat) => cat.id === categoryId);
  return category ? category.jobs : [];
}

/**
 * 모든 직무 옵션 가져오기
 */
export function getAllJobOptions(): string[] {
  return JOB_OPTIONS;
}

/**
 * 직무 카테고리 목록 가져오기
 */
export function getJobCategories() {
  return JOB_CATEGORIES;
}

/**
 * 직무가 유효한 옵션인지 확인
 */
export function isValidJobOption(job: string): boolean {
  return JOB_OPTIONS.includes(job);
}

/**
 * 직무 선택 검증
 */
export function validateJobSelection(job: string): {
  isValid: boolean;
  error?: string;
} {
  if (!job || job.trim().length === 0) {
    return {
      isValid: false,
      error: "직무를 선택해주세요",
    };
  }

  if (!isValidJobOption(job)) {
    return {
      isValid: false,
      error: "유효하지 않은 직무입니다",
    };
  }

  return { isValid: true };
}

/**
 * 직무 카테고리별 그리드 레이아웃 계산
 */
export function calculateJobGridLayout(): {
  categories: Array<{
    id: string;
    name: string;
    jobs: string[];
    gridCols: string;
  }>;
} {
  return {
    categories: JOB_CATEGORIES.map((category) => ({
      id: category.id,
      name: category.name,
      jobs: category.jobs,
      gridCols: getGridCols(category.jobs.length),
    })),
  };
}

/**
 * 직무 개수에 따른 그리드 컬럼 클래스 계산
 */
function getGridCols(jobCount: number): string {
  if (jobCount <= 2) return "grid-cols-2";
  if (jobCount <= 3) return "grid-cols-3";
  if (jobCount <= 4) return "grid-cols-4";
  if (jobCount <= 5) return "grid-cols-5";
  return "grid-cols-6";
}

/**
 * 직무 검색 기능
 */
export function searchJobs(query: string): string[] {
  if (!query || query.trim().length === 0) {
    return JOB_OPTIONS;
  }

  const normalizedQuery = query.toLowerCase().trim();

  return JOB_OPTIONS.filter((job) =>
    job.toLowerCase().includes(normalizedQuery)
  );
}

/**
 * 직무 선택 상태 관리 헬퍼
 */
export function createJobSelectionHelper() {
  let selectedJob: string | null = null;

  return {
    selectJob: (job: string) => {
      if (isValidJobOption(job)) {
        selectedJob = job;
      }
    },

    getSelectedJob: () => selectedJob,

    clearSelection: () => {
      selectedJob = null;
    },

    isValid: () => selectedJob !== null && isValidJobOption(selectedJob),
  };
}
