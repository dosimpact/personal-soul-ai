import { z } from "zod";
import { INTEREST_SELECTION_LIMITS } from "../modal/types/interests.types";

/**
 * 프로필 업데이트 스키마
 */
export const profileUpdateSchema = z.object({
  avatar_url: z.string().url().optional().nullable(),
  full_name: z
    .string()
    .min(1, "이름은 필수입니다")
    .max(50, "이름은 50자 이하여야 합니다")
    .optional(),
  username: z
    .string()
    .min(2, "닉네임은 최소 2자 이상이어야 합니다")
    .max(20, "닉네임은 20자 이하여야 합니다")
    .optional(),
  job: z.array(z.string()).optional().nullable(),
  interests: z.array(z.string()).optional().nullable(),
  website: z.string().url().optional().nullable(),
});

/**
 * 직무 업데이트 스키마
 */
export const jobUpdateSchema = z.object({
  job: z.array(z.string()).min(1, "직무를 선택해주세요"),
});

/**
 * 관심사 업데이트 스키마
 */
export const interestsUpdateSchema = z.object({
  interests: z
    .array(z.string())
    .min(
      INTEREST_SELECTION_LIMITS.MIN,
      `관심사는 최소 ${INTEREST_SELECTION_LIMITS.MIN}개 선택해주세요`
    )
    .max(
      INTEREST_SELECTION_LIMITS.MAX,
      `관심사는 최대 ${INTEREST_SELECTION_LIMITS.MAX}개까지 선택할 수 있습니다`
    ),
});

/**
 * 마케팅 설정 스키마
 */
export const marketingUpdateSchema = z.object({
  email_marketing: z.boolean(),
  sms_marketing: z.boolean(),
});

/**
 * 계정 삭제 확인 스키마
 */
export const accountDeletionSchema = z.object({
  confirmationText: z.literal("회원탈퇴", {
    errorMap: () => ({ message: "정확히 '회원탈퇴'를 입력해주세요" }),
  }),
});

/**
 * 유효성 검사 결과 타입
 */
export interface ValidationResult<T = unknown> {
  success: boolean;
  data?: T;
  errors?: Record<string, string>;
}

/**
 * 스키마 유효성 검사 헬퍼 함수
 */
export function validateSchema<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  try {
    const result = schema.parse(data);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      for (const err of error.errors) {
        const path = err.path.join(".");
        errors[path] = err.message;
      }
      return {
        success: false,
        errors,
      };
    }
    return {
      success: false,
      errors: { general: "유효성 검사 중 오류가 발생했습니다." },
    };
  }
}

/**
 * 관심사 선택 개수 검증
 */
export function validateInterestSelection(selectedCount: number): {
  isValid: boolean;
  error?: string;
} {
  if (selectedCount < INTEREST_SELECTION_LIMITS.MIN) {
    return {
      isValid: false,
      error: `최소 ${INTEREST_SELECTION_LIMITS.MIN}개를 선택해주세요`,
    };
  }

  if (selectedCount > INTEREST_SELECTION_LIMITS.MAX) {
    return {
      isValid: false,
      error: `최대 ${INTEREST_SELECTION_LIMITS.MAX}개까지 선택할 수 있습니다`,
    };
  }

  return { isValid: true };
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

  return { isValid: true };
}
