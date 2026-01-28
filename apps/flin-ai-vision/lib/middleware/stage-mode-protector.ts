import type { User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Stage Mode Protector
 *
 * IS_STAGE_MODE가 활성화된 경우:
 * 1. 로그인을 안한 경우 → 어드민 페이지로 리다이렉트
 * 2. 로그인을 한 경우 → 어드민을 제외한 모든 페이지 접근 가능
 *    (단, isAdmin이 아닌 경우 헤더를 통해 접근 제한 표시)
 * 3. 어드민 페이지는 로직에서 제외 (자체 로그인 페이지 있음)
 */
export function stageModeProtector(
  request: NextRequest,
  response: NextResponse,
  { user }: { user: User | null }
): NextResponse | undefined {
  // IS_STAGE_MODE가 비활성화된 경우 아무 작업도 하지 않음
  const isStageMode = process.env.IS_STAGE_MODE === "1";
  if (!isStageMode) {
    return undefined;
  }

  const url = request.nextUrl;
  const pathname = url.pathname;

  // locale을 제거한 순수 경로 추출 (예: /ko/admin-v2 -> /admin-v2)
  const pathWithoutLocale = pathname.replace(/^\/(ko|en)/, "");

  // 어드민 페이지는 자체 로그인 처리가 있으므로 제외
  const isAdminPath =
    pathWithoutLocale.startsWith("/admin-v2") ||
    pathWithoutLocale.startsWith("/admin");

  if (isAdminPath) {
    return undefined;
  }

  // 로그인하지 않은 경우 → 어드민 페이지로 리다이렉트
  if (!user) {
    // locale을 유지하면서 어드민 페이지로 리다이렉트
    const locale = pathname.match(/^\/(ko|en)/)?.[1] || "ko";
    const adminUrl = new URL(`/${locale}/admin-v2`, request.url);

    console.log(
      "[STAGE_MODE] Redirecting unauthenticated user to admin:",
      adminUrl.href
    );

    return NextResponse.redirect(adminUrl);
  }

  // 로그인한 경우 → X-Is-Stage-Mode 헤더 추가
  // (layout.tsx에서 isAdmin 체크 후 접근 제한 UI 표시용)
  response.headers.set("X-Is-Stage-Mode", "true");
  response.headers.set("X-Stage-Mode-Active", "1");

  console.log("[STAGE_MODE] Authenticated user accessing:", pathname);

  return undefined;
}
