import type { User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route Protector
 * 특정 경로에 대한 접근 제어를 수행합니다.
 */

// 인증이 필요한 경로 목록
const AUTHENTICATED_PATHS = ["/protected", "/another-protected-path"];
const AUTHENTICATED_REDIRECT_PATH = "/";

// 공개 전용 경로 (로그인한 사용자는 접근 불가)
const PUBLIC_ONLY_PATHS = ["/public-only-path"];
const PUBLIC_ONLY_REDIRECT_PATH = "/";

/**
 * 라우트 보호 로직을 수행
 * @param request - Next.js 요청 객체
 * @param response - Next.js 응답 객체
 * @param user - 인증된 사용자 정보
 * @returns 리다이렉트가 필요한 경우 NextResponse, 그렇지 않으면 undefined
 */
export function routeProtector(
  request: NextRequest,
  response: NextResponse,
  { user }: { user: User | null }
): NextResponse | undefined {
  const url = request.nextUrl;
  const pathname = url.pathname;

  // 인증이 필요한 경로인데 로그인하지 않은 경우
  if (AUTHENTICATED_PATHS.includes(pathname) && !user) {
    console.log(
      "[ROUTE_PROTECTOR] Redirecting unauthenticated user from:",
      pathname
    );
    return NextResponse.redirect(
      new URL(AUTHENTICATED_REDIRECT_PATH, request.url)
    );
  }

  // 공개 전용 경로인데 로그인한 경우
  if (PUBLIC_ONLY_PATHS.includes(pathname) && user) {
    console.log(
      "[ROUTE_PROTECTOR] Redirecting authenticated user from:",
      pathname
    );
    return NextResponse.redirect(
      new URL(PUBLIC_ONLY_REDIRECT_PATH, request.url)
    );
  }

  return undefined;
}
