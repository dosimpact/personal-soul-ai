import { z } from "zod";
import { parseDateStringToDate } from "../../common/utils/date-utils";

export const createSummaryDataV2Schema = z.object({
  video_id: z.string().min(1, "video_id는 필수입니다"),
  title: z.string().optional(),
  url: z.string().url().optional(),
  description: z.string().optional(),
  channel_url: z.string().url().optional(),
  upload_date: z
    .string()
    .optional()
    .or(z.null())
    .transform((val) => (val ? parseDateStringToDate(val) : null)),
  duration: z.number().int().positive().optional(),
  view_count: z.number().int().positive().optional(),
  prompt_type: z.string().min(1, "prompt_type은 필수입니다"),
  language_code: z.string().length(5, "language_code는 5자리여야 합니다"),
  summary: z.string().optional(),
  prompt_version: z.string().optional(),
  model: z.string().optional(),
});

export type CreateSummaryDataV2Dto = Omit<
  z.infer<typeof createSummaryDataV2Schema>,
  "upload_date"
> & {
  upload_date: Date | null | undefined;
};
