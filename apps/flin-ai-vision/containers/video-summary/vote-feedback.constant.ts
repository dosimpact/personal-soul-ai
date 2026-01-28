export type VoteFeedbackType = "summarysurvey_good" | "summarysurvey_bad";

export interface VoteFeedbackOption {
  value: string;
  label: string;
}

export const VOTE_FEEDBACK_OPTIONS: Record<
  VoteFeedbackType,
  VoteFeedbackOption[]
> = {
  summarysurvey_good: [
    { value: "clean_summary", label: "요약이 깔끔해요" },
    { value: "organized_by_topic", label: "주제별로 정리 되어있어요" },
    { value: "useful_timestamp", label: "타임스탬프가 유용해요" },
    { value: "found_info_quickly", label: "원하는 정보를 빠르게 찾았어요" },
  ],
  summarysurvey_bad: [
    { value: "content_difficult", label: "내용이 어렵게 느껴졌어요" },
    { value: "slow_summary_speed", label: "요약 속도가 느려요" },
    { value: "content_too_long", label: "내용이 너무 길어요" },
    { value: "content_too_short", label: "내용이 너무 짧아요" },
    { value: "insufficient_explanation", label: "설명이 부족했어요" },
    { value: "feels_stiff", label: "딱딱하게 느껴져요" },
    { value: "inaccurate_timestamp", label: "타임스탬프가 정확하지 않아요" },
    { value: "different_from_video", label: "영상내용과 달라요" },
    { value: "unclear_words", label: "불명확한 단어가 있어요" },
  ],
} as const;

export type GoodFeedbackValue =
  (typeof VOTE_FEEDBACK_OPTIONS.summarysurvey_good)[number]["value"];
export type BadFeedbackValue =
  (typeof VOTE_FEEDBACK_OPTIONS.summarysurvey_bad)[number]["value"];
export type FeedbackValue = GoodFeedbackValue | BadFeedbackValue;
