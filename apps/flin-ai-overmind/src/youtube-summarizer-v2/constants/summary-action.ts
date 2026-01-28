export const summaryAction = {
  summaryGeneral: "summaryGeneral",
  summary3line: "summary3line",
  summaryArticle: "summaryArticle",
  summaryQnA: "summaryQnA",
  summaryVideoTagRoles: "summaryVideoTagRoles",
  summaryVideoTagCategories: "summaryVideoTagCategories",
} as const;

export type SummaryActionType =
  (typeof summaryAction)[keyof typeof summaryAction];
