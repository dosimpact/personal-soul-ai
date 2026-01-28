import { z } from "zod";

/**
 * 비디오 태그 분류를 위한 스키마
 * 비디오 스크립트를 분석하여 사전 정의된 태그로 분류합니다.
 */
export const videoScriptTagSchema = z.object({
  selectedTags: z
    .array(
      z.object({
        tag: z.string().array().describe("선택된 태그"),
        confidence: z
          .number()
          .min(0)
          .max(100)
          .describe("해당 태그에 대한 신뢰도 점수 (0-100)"),
        reason: z.string().describe("이 태그가 선택된 이유에 대한 간단한 설명"),
      })
    )
    .describe(
      "선택된 태그 배열. 각 태그는 신뢰도 점수와 선택 이유를 포함합니다."
    ),
  summary: z.string().optional().describe("비디오 스크립트의 간단한 요약"),
  mainCategory: z.string().optional().describe("비디오의 주요 카테고리"),
});

export type VideoScriptTagResult = z.infer<typeof videoScriptTagSchema>;
