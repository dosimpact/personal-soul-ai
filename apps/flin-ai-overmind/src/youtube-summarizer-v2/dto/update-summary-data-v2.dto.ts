import { z } from "zod";
import { parseDateStringToDate } from "../../common/utils/date-utils";

export const updateSummaryDataV2Schema = z.object({
  title: z.string().optional(),
  url: z.string().url().optional(),
  description: z.string().optional(),
  channel_url: z.string().url().optional(),
  upload_date: z
    .string()
    .optional()
    .transform((val) => (val ? parseDateStringToDate(val) : undefined)),
  duration: z.number().int().positive().optional(),
  view_count: z.number().int().positive().optional(),
  prompt_type: z.string().min(1, "prompt_type은 필수입니다").optional(),
  language_code: z.string().length(5, "language_code는 5자리여야 합니다").optional(),
  summary: z.string().optional(),
  prompt_version: z.string().optional(),
  model: z.string().optional(),
});

export type UpdateSummaryDataV2Dto = Omit<
  z.infer<typeof updateSummaryDataV2Schema>,
  "upload_date"
> & {
  upload_date: Date | undefined;
};
