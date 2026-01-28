/**
 * 인증 관련 유틸리티 함수들
 */

/**
 * Supabase Auth 리다이렉트 URL을 생성합니다.
 * @param pathname - 현재 경로 (예: "/dashboard")
 * @param search - 쿼리 파라미터 (예: "?tab=settings")
 * @returns 완전한 리다이렉트 URL
 */
export const createAuthRedirectUrl = (pathname: string, search: string = ""): string => {
  if (typeof window === "undefined") {
    return "";
  }

  const protocol = window.location.protocol;
  const host = window.location.host;
  const next = encodeURIComponent(pathname + search);
  
  return `${protocol}//${host}/api/auth/callback?next=${next}`;
};

/**
 * 현재 페이지의 리다이렉트 URL을 생성합니다.
 * @returns 현재 페이지로 돌아올 수 있는 리다이렉트 URL
 */
export const createCurrentPageRedirectUrl = (): string => {
  if (typeof window === "undefined") {
    return "";
  }

  return createAuthRedirectUrl(window.location.pathname, window.location.search);
};
