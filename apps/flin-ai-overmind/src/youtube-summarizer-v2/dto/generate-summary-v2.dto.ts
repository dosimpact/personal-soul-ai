import { z } from "zod";
import { summaryAction } from "../constants/summary-action";

export const generateSummaryV2Schema = z.object({
  video_id: z.string().min(1, "video_id는 필수입니다"),
  action: z
    .array(
      z.enum([
        summaryAction.summaryGeneral,
        summaryAction.summary3line,
        summaryAction.summaryArticle,
        summaryAction.summaryQnA,
        summaryAction.summaryVideoTagRoles,
        summaryAction.summaryVideoTagCategories,
      ])
    )
    .min(1, "최소 하나의 action이 필요합니다"),
  promptVersionCode: z.string(),
  model: z.string(),
});

export type GenerateSummaryV2Dto = z.infer<typeof generateSummaryV2Schema>;
