import { z } from "zod";

import { pipe, groupBy, mapValues } from "remeda";
import { videoScriptTagSchema } from "@/app/api/yt-summary/video-tag-object-stream/schema";

/* entity type  */
export type PromptManagement = {
  id: number;
  version: number;
  created_at: string;
  updated_at: string;
  prompt_version: string;
  prompt_type: string;
  system_prompt: string;
};

export interface PromptUpsertRequest {
  prompt_version: string;
  prompt_type: string;
  system_prompt: string;
}

// 프롬프트 타입들을 직접 타입으로 사용
export type PromptType =
  | "summaryVideoTagCategories"
  | "summaryVideoTagRoles"
  | "summaryQnA"
  | "summaryArticle"
  | "summary3line"
  | "summaryOneline"
  | "translateVideoTitleToKoKr";

export const PromptTypeEnum: Record<PromptType, PromptType> = {
  summaryVideoTagCategories: "summaryVideoTagCategories",
  summaryVideoTagRoles: "summaryVideoTagRoles",
  summaryQnA: "summaryQnA",
  summaryArticle: "summaryArticle",
  summary3line: "summary3line",
  summaryOneline: "summaryOneline",
  translateVideoTitleToKoKr: "translateVideoTitleToKoKr",
};

/* entity utils  */
// type을 key로 하는 map 생성
export const getPromptMap = <K extends string>(
  prompts: PromptManagement[]
): Record<K, PromptManagement> => {
  return pipe(
    prompts,
    groupBy((prompt) => prompt.prompt_type),
    mapValues((groupedPrompts) => groupedPrompts[0])
  ) as Record<K, PromptManagement>;
};

/* schema */
export const notificationSchema = z.object({
  name: z.string().describe("Name of a fictional person."),
  message: z.string().describe("Message. Do not use emojis or links."),
});

// deprecated 핵심 요약
export const Summary3LineSchema = z.object({
  type: z.literal("summary_3line"),
  text: z.string(),
});

// deprecated  한 줄 요약
export const SummaryOnelineSchema = z.object({
  type: z.literal("summary_oneline"),
  text: z.string(),
});

// deprecated 아티클 요약
export const SummaryArticleSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("summary_title"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("heading"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("paragraph"),
    text: z.string(),
    timestamp: z.string().nullable(),
  }),
]);

// deprecated  QnA 요약
export const SummaryQnASchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("question"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("answer"),
    text: z.string(),
  }),
]);

// Video Role Tag
export const SummaryVideoTagRolesSchema = videoScriptTagSchema;

// Video Category Tag
export const SummaryVideoTagCategoriesSchema = videoScriptTagSchema;

// 비디오 제목 한국어 번역
export const TranslateVideoTitleToKoKrSchema = z.object({
  type: z.literal("translate_video_title"),
  text: z.string(),
});

// schema selector
export const schemaSelector = (promptType: PromptType) => {
  const schemaMap = {
    [PromptTypeEnum.summary3line]: Summary3LineSchema,
    [PromptTypeEnum.summaryArticle]: SummaryArticleSchema,
    [PromptTypeEnum.summaryQnA]: SummaryQnASchema,
    [PromptTypeEnum.summaryVideoTagRoles]: SummaryVideoTagRolesSchema,
    [PromptTypeEnum.summaryVideoTagCategories]: SummaryVideoTagCategoriesSchema,
    [PromptTypeEnum.summaryOneline]: SummaryOnelineSchema,
    [PromptTypeEnum.translateVideoTitleToKoKr]: TranslateVideoTitleToKoKrSchema,
  };

  if (!schemaMap[promptType])
    throw new Error(`Schema not found for prompt type: ${promptType}`);

  return schemaMap[promptType];
};
