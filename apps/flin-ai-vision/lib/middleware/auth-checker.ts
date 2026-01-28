import type { User } from "@supabase/supabase-js";
import type { NextRequest, NextResponse } from "next/server";
import { createSupabaseMiddlewareClient } from "../supabase/server-client";

/**
 * Authentication Checker
 * 요청의 인증 상태를 확인하고 응답 헤더에 인증 정보를 추가합니다.
 */

/**
 * 요청의 인증 상태를 확인하고 사용자 정보를 반환
 * @param request - Next.js 요청 객체
 * @param response - Next.js 응답 객체
 * @returns 인증된 사용자 정보 (없으면 null)
 */
export async function checkAuthentication(
  request: NextRequest,
  response: NextResponse
): Promise<User | null> {
  const supabase = await createSupabaseMiddlewareClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthenticated = !!user;

  // 응답 헤더에 인증 정보 추가
  response.headers.set("x-is-authenticated", isAuthenticated.toString());
  response.headers.set("x-user-id", String(user?.id || ""));

  // 쿠키에도 저장 (다른 목적으로 사용될 수 있음)
  if (user) {
    response.cookies.set("x-user-id", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7일
    });
    response.cookies.set("x-is-authenticated", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
  } else {
    // 로그아웃 시 쿠키 삭제
    response.cookies.delete("x-user-id");
    response.cookies.delete("x-is-authenticated");
  }

  return user;
}
