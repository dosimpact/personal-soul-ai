"use server";

import "server-only";
import { LOG_TYPE } from "@/lib/logger";
import { logger } from "@/lib/logger/server-side";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { redirect } from "next/navigation";
import { createSupabaseAdminServerClient } from "@/lib/supabase/admin-client";

// get user profile by session
export async function getUserProfileBySession() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    return profile;
  } catch (error) {
    logger.error(LOG_TYPE.ACTION_GET_USER_PROFILE_ERROR, error as Error, {
      action: "getUserProfileBySession",
    });
    throw error;
  }
}

// 로그인 여부 확인 - server action protector
export async function verifyAuthentication({
  redirectUrlWhenLoggedOut,
  throwErrorWhenUnauthenticated = false,
}: {
  redirectUrlWhenLoggedOut?: string;
  throwErrorWhenUnauthenticated?: boolean;
} = {}) {
  const supabase = await createSupabaseServerClient();

  return supabase.auth
    .getUser()
    .catch((error) => {
      // getUser()의 에러만 로깅
      logger.error(LOG_TYPE.ACTION_VERIFY_AUTH_ERROR, error as Error, {
        action: "verifyAuthentication",
      });
      throw error;
    })
    .then(({ data: { user } }) => {
      if (!user) {
        // 유저가 없는 경우 리다이렉트 처리
        if (redirectUrlWhenLoggedOut) {
          redirect(redirectUrlWhenLoggedOut);
        }

        if (throwErrorWhenUnauthenticated) {
          throw new Error("User not found");
        }

        return null;
      }

      return user;
    });
}

// 어드민 여부 확인
export async function getIsAdmin() {
  try {
    const user = await getUserProfileBySession();

    const isAdmin = user?.is_admin;

    return isAdmin;
  } catch (error) {
    logger.error(LOG_TYPE.ACTION_VERIFY_ADMIN_ERROR, error as Error, {
      action: "getIsAdmin",
    });
    throw error;
  }
}

/**
 * 회원 탈퇴 함수 (Auth 사용자 삭제)
 * Supabase Admin API를 사용하여 실제 Auth 사용자를 삭제합니다.
 */
export interface DeleteAuthUserResponse {
  success: boolean;
  message: string;
  error?: string;
}

export async function deleteAuthUser({
  confirmationText,
}: {
  confirmationText: string;
}): Promise<DeleteAuthUserResponse> {
  try {
    // 먼저 현재 사용자 확인
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: "인증된 사용자가 아닙니다.",
        error: "UNAUTHORIZED",
      };
    }

    // 확인 텍스트 검증
    if (!confirmationText || confirmationText.trim() !== "회원탈퇴") {
      return {
        success: false,
        message:
          "확인 텍스트가 올바르지 않습니다. '회원탈퇴'를 정확히 입력해주세요.",
        error: "INVALID_CONFIRMATION",
      };
    }

    // Admin 클라이언트로 실제 Auth 사용자 삭제
    const adminSupabase = createSupabaseAdminServerClient();
    const { error: deleteError } = await adminSupabase.auth.admin.deleteUser(
      user.id,
      false // false = 하드 삭제, true = 소프트 삭제
    );

    if (deleteError) {
      logger.error(LOG_TYPE.ACTION_VERIFY_AUTH_ERROR, deleteError as Error, {
        action: "deleteAuthUser",
        userId: user.id,
      });
      throw deleteError;
    }

    // 프로필도 함께 삭제 처리 (CASCADE로 자동 삭제되지만, 명시적으로 status 업데이트)
    const { error: profileError } = await adminSupabase
      .from("profiles")
      .update({
        status: "deleted",
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (profileError) {
      // 프로필 업데이트 실패는 로그만 남기고 계속 진행
      logger.error(LOG_TYPE.ACTION_VERIFY_AUTH_ERROR, profileError as Error, {
        action: "deleteAuthUser - profile update",
        userId: user.id,
      });
    }

    return {
      success: true,
      message: "계정이 성공적으로 삭제되었습니다.",
    };
  } catch (error) {
    logger.error(LOG_TYPE.ACTION_VERIFY_AUTH_ERROR, error as Error, {
      action: "deleteAuthUser",
    });
    return {
      success: false,
      message: "계정 삭제 중 오류가 발생했습니다.",
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
    };
  }
}
