/**
 * Main Middleware
 *
 * 요청 처리 흐름:
 * 1. i18n 처리 (next-intl)
 * 2. 인증 체크
 * 3. Stage Mode 보호 (IS_STAGE_MODE 활성화 시)
 * 4. 라우트 보호
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import * as Sentry from "@sentry/nextjs";

// Middleware 모듈들
import { checkAuthentication } from "./lib/middleware/auth-checker";
import { routeProtector } from "./lib/middleware/route-protector";
import { stageModeProtector } from "./lib/middleware/stage-mode-protector";
import { shouldSkipMiddleware } from "./lib/middleware/utils";

// Create the next-intl middleware
const intlMiddleware = createMiddleware(routing);

/**
 * Main Middleware 함수
 * 모든 요청에 대해 순차적으로 처리를 수행합니다.
 */
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log("[MIDDLEWARE] Processing:", pathname);

  // 1. API/정적 파일 경로는 i18n 미들웨어 건너뛰기
  const skipIntl = shouldSkipMiddleware(pathname);

  let response = NextResponse.next();

  if (skipIntl) {
    response = NextResponse.next();
  } else {
    // i18n 처리
    const intlResponse = intlMiddleware(request);
    response = intlResponse || NextResponse.next();
  }

  // 2. 인증 정보 확인
  const user = await checkAuthentication(request, response);

  // Sentry 스코프에 사용자 정보 설정
  if (user) {
    Sentry.setUser({
      id: user.id,
      email: user.email || undefined,
      username: user.user_metadata?.name || user.email || undefined,
    });
  } else {
    // 로그아웃된 사용자는 null로 설정
    Sentry.setUser(null);
  }

  // 3. Stage Mode 보호 (환경변수로 제어)
  const stageModeResult = stageModeProtector(request, response, { user });
  if (stageModeResult) {
    return stageModeResult;
  }

  // 4. 일반 라우트 보호
  const protectionResult = routeProtector(request, response, { user });
  if (protectionResult) {
    return protectionResult;
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * BlackListing
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
