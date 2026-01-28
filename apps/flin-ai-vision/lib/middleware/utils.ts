/**
 * Middleware Utility Functions
 * 미들웨어에서 사용하는 공통 유틸리티 함수들
 */

/**
 * API 경로인지 확인
 * @param pathname - 확인할 경로
 * @returns API 경로 여부
 */
export function isApiRoute(pathname: string): boolean {
  return pathname.startsWith("/api");
}

/**
 * 정적 파일 경로인지 확인
 * @param pathname - 확인할 경로
 * @returns 정적 파일 경로 여부
 */
export function isStaticFileRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/sitemap.xml") ||
    pathname.startsWith("/robots.txt") ||
    pathname.startsWith("/animations") ||
    pathname.startsWith("/logo") ||
    pathname.startsWith("/static")
  );
}

/**
 * 미들웨어 처리를 건너뛸 경로인지 확인
 * @param pathname - 확인할 경로
 * @returns 건너뛸 경로 여부
 */
export function shouldSkipMiddleware(pathname: string): boolean {
  return isApiRoute(pathname) || isStaticFileRoute(pathname);
}
