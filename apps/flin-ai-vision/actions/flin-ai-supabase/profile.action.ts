"use server";

import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { getUserProfileBySession } from "./auth.action";
import { parseJsonArray } from "@/lib/supabase/utils/profiles";
import { INTEREST_SELECTION_LIMITS } from "@/containers/profile/modal/types/interests.types";
import type { MarketingPreferences } from "@/containers/profile/types/marketing.types";

/**
 * 서버 액션 공통 응답 타입
 */
export interface ActionResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * 마케팅 약관 동의 정보
 */
export interface MarketingTerms {
  email?: boolean;
  sms?: boolean;
}

/**
 * 프로필 조회 응답
 */
export type GetProfileResponse = ActionResponse<{
  profile: {
    id: string;
    avatar_url: string | null;
    full_name: string | null;
    username: string | null;
    job: string[] | null;
    inflow_channels: string[] | null;
    interests: string[] | null;
    website: string | null;
    marketing_terms: string[] | null; // ["agree"] 또는 []
    status?: "deleted" | "suspended" | null;
    created_at: string | null;
    updated_at: string | null;
  };
  user: {
    email: string;
  };
}>;

/**
 * 프로필 업데이트 응답
 */
export type UpdateProfileResponse = ActionResponse<{
  id: string;
  updated_at: string;
}>;

/**
 * 마케팅 설정 업데이트 응답
 */
export type UpdateMarketingResponse = ActionResponse<{
  email_marketing: boolean;
  sms_marketing: boolean;
}>;

/**
 * 계정 삭제 응답
 */
export type DeleteAccountResponse = ActionResponse<{
  deleted: boolean;
}>;

/**
 * Server Actions 직렬화 헬퍼 함수
 * Date 객체나 클래스 인스턴스를 plain object로 변환
 */
function serializeResponse<T>(response: T): T {
  try {
    return JSON.parse(JSON.stringify(response)) as T;
  } catch (error) {
    console.error("응답 직렬화 오류:", error);
    return response;
  }
}

/**
 * 프로필 정보 조회 함수
 */
export async function getProfile(): Promise<GetProfileResponse> {
  try {
    const supabase = await createSupabaseServerClient();
    const profileRaw = await getUserProfileBySession();

    if (!profileRaw) {
      const errorResponse = {
        success: false,
        message: "사용자 프로필을 찾을 수 없습니다.",
        error: "PROFILE_NOT_FOUND",
      };
      return serializeResponse(errorResponse);
    }

    // profile 객체를 먼저 직렬화하여 plain object로 변환
    // 이렇게 하면 Date 객체나 클래스 인스턴스가 plain object로 변환됩니다
    const profileSerialized = serializeResponse(profileRaw);

    // 직렬화된 객체에서 안전하게 속성 추출
    const profile = profileSerialized as {
      id: unknown;
      avatar_url: unknown;
      full_name: unknown;
      username: unknown;
      job: unknown;
      inflow_channels: unknown;
      interests: unknown;
      website: unknown;
      marketing_terms: unknown;
      status: unknown;
      created_at: unknown;
      updated_at: unknown;
    };

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const userEmail = user?.email ?? "";

    // Date 객체를 문자열로 안전하게 변환하는 헬퍼 함수
    const safeStringifyDate = (value: unknown): string | null => {
      if (!value) return null;
      if (value instanceof Date) {
        return value.toISOString();
      }
      if (typeof value === "string") {
        return value;
      }
      return String(value);
    };

    // JSON 필드를 plain array로 안전하게 변환
    const jobArray = parseJsonArray(profile.job);
    const inflowChannelsArray = parseJsonArray(profile.inflow_channels);
    const interestsArray = parseJsonArray(profile.interests);
    // marketing_terms는 배열 형식으로 저장됨 (["agree"] 또는 [])
    const marketingTermsArray = parseJsonArray(
      profile.marketing_terms as string[] | null | undefined
    );

    // Plain object로 변환하여 반환
    const parsedProfile = {
      id: String(profile.id ?? ""),
      avatar_url: profile.avatar_url ? String(profile.avatar_url) : null,
      full_name: profile.full_name ? String(profile.full_name) : "닉네임",
      username: profile.username ? String(profile.username) : "닉네임",
      job: jobArray,
      inflow_channels: inflowChannelsArray,
      interests: interestsArray,
      website: profile.website ? String(profile.website) : null,
      marketing_terms: marketingTermsArray,
      status:
        (profile.status as "deleted" | "suspended" | null | undefined) ?? null,
      created_at: safeStringifyDate(profile.created_at),
      updated_at: safeStringifyDate(profile.updated_at),
    };

    const response = {
      success: true,
      message: "프로필 정보를 성공적으로 조회했습니다.",
      data: {
        profile: parsedProfile,
        user: {
          email: userEmail,
        },
      },
    };

    // 전체 응답을 직렬화하여 plain object로 변환
    return serializeResponse(response);
  } catch (error) {
    console.error("프로필 조회 오류:", error);
    const errorResponse = {
      success: false,
      message: "프로필 조회 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 직무 정보 수정 함수 (Array<string> 업데이트)
 */
export async function updateJob(
  jobData: string[]
): Promise<UpdateProfileResponse> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    if (!Array.isArray(jobData)) {
      return {
        success: false,
        message: "직무 데이터 형식이 올바르지 않습니다.",
        error: "INVALID_JOB_DATA",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        job: jobData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    const response = {
      success: true,
      message: "직무 정보가 성공적으로 업데이트되었습니다.",
      data: {
        id: user.id,
        updated_at: new Date().toISOString(),
      },
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("직무 업데이트 오류:", error);
    const errorResponse = {
      success: false,
      message: "직무 정보 업데이트 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 직무 정보 단일 선택 업데이트 (첫 번째 요소만 사용)
 */
export async function updateJobSingle(
  job: string
): Promise<UpdateProfileResponse> {
  return updateJob([job]);
}

/**
 * 유입경로 정보 수정 함수 (Array<string> 업데이트, 단일 선택)
 */
export async function updateInflowChannel(
  inflowChannel: string
): Promise<UpdateProfileResponse> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    if (!inflowChannel || typeof inflowChannel !== "string") {
      return {
        success: false,
        message: "유입경로 데이터 형식이 올바르지 않습니다.",
        error: "INVALID_INFLOW_CHANNEL_DATA",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        inflow_channels: [inflowChannel],
        marketing_terms: ["agree"],
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    const response = {
      success: true,
      message: "유입경로 정보가 성공적으로 업데이트되었습니다.",
      data: {
        id: user.id,
        updated_at: new Date().toISOString(),
      },
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("유입경로 업데이트 오류:", error);
    const errorResponse = {
      success: false,
      message: "유입경로 정보 업데이트 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 관심사 정보 수정 함수 (Array<string> 업데이트)
 */
export async function updateInterests(
  interestsData: string[]
): Promise<UpdateProfileResponse> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    if (!Array.isArray(interestsData)) {
      return {
        success: false,
        message: "관심사 데이터 형식이 올바르지 않습니다.",
        error: "INVALID_INTERESTS_DATA",
      };
    }

    // 선택 개수 검증 (3-6개)
    if (
      interestsData.length < INTEREST_SELECTION_LIMITS.MIN ||
      interestsData.length > INTEREST_SELECTION_LIMITS.MAX
    ) {
      return {
        success: false,
        message: `관심사는 ${INTEREST_SELECTION_LIMITS.MIN}개에서 ${INTEREST_SELECTION_LIMITS.MAX}개까지 선택할 수 있습니다.`,
        error: "INVALID_SELECTION_COUNT",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        interests: interestsData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    const response = {
      success: true,
      message: "관심사 정보가 성공적으로 업데이트되었습니다.",
      data: {
        id: user.id,
        updated_at: new Date().toISOString(),
      },
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("관심사 업데이트 오류:", error);
    const errorResponse = {
      success: false,
      message: "관심사 정보 업데이트 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 마케팅 설정 수정 함수
 */
export async function updateMarketing(
  marketingData: MarketingPreferences
): Promise<UpdateMarketingResponse> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    if (
      typeof marketingData.email_marketing !== "boolean" ||
      typeof marketingData.sms_marketing !== "boolean"
    ) {
      return {
        success: false,
        message: "마케팅 설정 데이터 형식이 올바르지 않습니다.",
        error: "INVALID_MARKETING_DATA",
      };
    }

    const supabase = await createSupabaseServerClient();

    // marketing_terms는 ["agree"] 배열 형식으로 저장
    // 동의하면 ["agree"], 미동의하면 빈 배열 []
    const marketing_terms = marketingData.email_marketing ? ["agree"] : [];

    const { error } = await supabase
      .from("profiles")
      .update({
        marketing_terms,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    const updatedMarketing = {
      email_marketing: marketingData.email_marketing,
      sms_marketing: marketingData.sms_marketing,
    };

    const response = {
      success: true,
      message: "마케팅 설정이 성공적으로 업데이트되었습니다.",
      data: updatedMarketing,
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("마케팅 설정 업데이트 오류:", error);
    const errorResponse = {
      success: false,
      message: "마케팅 설정 업데이트 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 마케팅 설정 조회 함수
 */
export async function getMarketing(): Promise<
  ActionResponse<MarketingPreferences>
> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("marketing_terms")
      .eq("id", user.id)
      .single();

    if (error) {
      throw error;
    }

    const marketing_terms =
      (profile?.marketing_terms as { email?: boolean; sms?: boolean }) || {};

    const marketing: MarketingPreferences = {
      email_marketing: marketing_terms.email ?? false,
      sms_marketing: marketing_terms.sms ?? false,
    };

    const response = {
      success: true,
      message: "마케팅 설정을 성공적으로 조회했습니다.",
      data: marketing,
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("마케팅 설정 조회 오류:", error);
    const errorResponse = {
      success: false,
      message: "마케팅 설정 조회 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 계정 삭제 함수 (소프트 삭제)
 */
export async function deleteAccount({
  confirmationText,
}): Promise<DeleteAccountResponse> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    if (!confirmationText || confirmationText.trim() !== "회원탈퇴") {
      return {
        success: false,
        message:
          "확인 텍스트가 올바르지 않습니다. '회원탈퇴'를 정확히 입력해주세요.",
        error: "INVALID_CONFIRMATION",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("profiles")
      .update({
        status: "deleted",
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) {
      throw error;
    }

    const response = {
      success: true,
      message: "계정이 성공적으로 삭제되었습니다.",
      data: {
        deleted: true,
      },
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("계정 삭제 오류:", error);
    const errorResponse = {
      success: false,
      message: "계정 삭제 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}

/**
 * 계정 삭제 확인 함수 (사전 검증용)
 */
export async function validateAccountDeletion(): Promise<
  ActionResponse<{
    canDelete: boolean;
    warningMessage?: string;
  }>
> {
  try {
    const user = await getUserProfileBySession();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    const supabase = await createSupabaseServerClient();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("status")
      .eq("id", user.id)
      .single();

    if (error) {
      throw error;
    }

    if (profile?.status === "deleted") {
      return {
        success: false,
        message: "이미 삭제된 계정입니다.",
        error: "ALREADY_DELETED",
      };
    }

    if (profile?.status === "suspended") {
      return {
        success: false,
        message: "정지된 계정은 삭제할 수 없습니다.",
        error: "SUSPENDED_ACCOUNT",
      };
    }

    const response = {
      success: true,
      message: "계정 삭제 검증이 완료되었습니다.",
      data: {
        canDelete: true,
        warningMessage:
          "계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.",
      },
    };

    return serializeResponse(response);
  } catch (error) {
    console.error("계정 삭제 검증 오류:", error);
    const errorResponse = {
      success: false,
      message: "계정 삭제 검증 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
    return serializeResponse(errorResponse);
  }
}
