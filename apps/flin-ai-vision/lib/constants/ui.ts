// UI 메시지
export const UI_MESSAGES = {
  YT_URL_PLACEHOLDER: "https://www.youtube.com/watch?v=...",
  ANALYZE_BUTTON: "분석하기",
  ANALYZING: "분석중",
  LOADING: "로딩 중...",
  ANALYZING_TRANSCRIPT: "스크립트를 분석 중입니다...",
  INPUT_URL_PROMPT: "YouTube URL을 입력하여 시작하세요",
  NO_DATA_PROMPT: "YouTube 링크를 입력하면\n요약 정보가 여기에 표시됩니다",
} as const;

// 탭 설정
export const SUMMARY_TABS = {
  THREE_SUMMARY: {
    id: "three-summary",
    label: "핵심 요약",
  },
  INFORMATION_SUMMARY: {
    id: "information-summary",
    label: "정보획득목적",
  },
  GENERAL_SUMMARY: {
    id: "general-summary",
    label: "일반 요약",
  },
} as const;

// 레이아웃 클래스
export const LAYOUT_CLASSES = {
  MAIN_CONTAINER: "flex h-full bg-background",
  LEFT_PANEL: "flex-1 border-r border-border",
  RIGHT_PANEL: "flex-1 flex flex-col",
  SECTION_PADDING: "p-6",
  BORDER_BOTTOM: "border-b border-border",
} as const;
