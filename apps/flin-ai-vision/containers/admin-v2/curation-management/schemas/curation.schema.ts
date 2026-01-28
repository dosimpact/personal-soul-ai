import { z } from "zod";

export const curationFormSchema = z
  .object({
    title: z
      .string()
      .min(1, "주제 타이틀을 입력해주세요")
      .max(100, "주제 타이틀은 25자 이하로 입력해주세요"),
    subtitle: z
      .string()
      .min(1, "서브 타이틀을 입력해주세요")
      .max(300, "서브 타이틀은 300자 이하로 입력해주세요"),
    priority: z
      .number()
      .int("정수를 입력해주세요")
      .positive("노출 순서는 1 이상이어야 합니다"),
    start_date: z.string().nullable().optional(),
    end_date: z.string().nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.start_date && data.end_date) {
        return new Date(data.start_date) <= new Date(data.end_date);
      }
      return true;
    },
    {
      message: "종료일은 시작일보다 이후여야 합니다",
      path: ["end_date"],
    }
  );

export type CurationFormSchema = z.infer<typeof curationFormSchema>;
