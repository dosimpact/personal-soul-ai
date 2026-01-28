/**
 * Window 객체 관련 유틸리티 함수들
 * SSR 환경에서 안전하게 window 객체를 사용하기 위한 헬퍼 함수들
 */

/**
 * window 객체가 사용 가능한지 확인합니다.
 * @returns window 객체가 존재하면 true, 없으면 false
 */
export const isWindowAvailable = (): boolean => {
  return typeof window !== "undefined";
};

/**
 * window.location.href를 안전하게 가져옵니다.
 * @param fallback - window가 없을 때 반환할 기본값 (기본값: "")
 * @returns 현재 페이지의 URL 또는 fallback 값
 */
export const getWindowHref = (fallback: string = ""): string => {
  if (typeof window !== "undefined") {
    return window.location.href;
  }
  return fallback;
};

/**
 * window.location.pathname을 안전하게 가져옵니다.
 * @param fallback - window가 없을 때 반환할 기본값 (기본값: "")
 * @returns 현재 페이지의 pathname 또는 fallback 값
 */
export const getWindowPathname = (fallback: string = ""): string => {
  if (typeof window !== "undefined") {
    return window.location.pathname;
  }
  return fallback;
};

/**
 * window.location.search를 안전하게 가져옵니다.
 * @param fallback - window가 없을 때 반환할 기본값 (기본값: "")
 * @returns 현재 페이지의 search 쿼리 또는 fallback 값
 */
export const getWindowSearch = (fallback: string = ""): string => {
  if (typeof window !== "undefined") {
    return window.location.search;
  }
  return fallback;
};

/**
 * window.location.hostname을 안전하게 가져옵니다.
 * @param fallback - window가 없을 때 반환할 기본값 (기본값: "")
 * @returns 현재 페이지의 hostname 또는 fallback 값
 */
export const getWindowHostname = (fallback: string = ""): string => {
  if (typeof window !== "undefined") {
    return window.location.hostname;
  }
  return fallback;
};

/**
 * window.location.origin을 안전하게 가져옵니다.
 * @param fallback - window가 없을 때 반환할 기본값 (기본값: "")
 * @returns 현재 페이지의 origin 또는 fallback 값
 */
export const getWindowOrigin = (fallback: string = ""): string => {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return fallback;
};

/**
 * Flin AI suffix를 생성합니다.
 * 현재 페이지 URL을 포함한 "Flin AI" 접미사를 반환합니다.
 * @param prefix - 접두사 (기본값: "\n")
 * @param suffix - 접미사 (기본값: " - Flin AI")
 * @returns 포맷된 문자열 또는 빈 문자열 (window가 없을 때)
 */
export const createFlinAISuffix = (
  prefix: string = "\n",
  suffix: string = " - Flin AI"
): string => {
  if (typeof window !== "undefined") {
    return `${prefix}${window.location.href}${suffix}`;
  }
  return "";
};

/**
 * window.open을 안전하게 실행합니다.
 * @param url - 열 URL
 * @param target - 타겟 (기본값: "_blank")
 * @param features - 창 기능 옵션
 * @returns Window 객체 또는 null
 */
export const safeWindowOpen = (
  url: string,
  target: string = "_blank",
  features?: string
): Window | null => {
  if (typeof window !== "undefined") {
    return window.open(url, target, features);
  }
  return null;
};

/**
 * window.location.reload를 안전하게 실행합니다.
 * @param forceReload - 강제 리로드 여부 (기본값: false)
 */
export const safeWindowReload = (forceReload: boolean = false): void => {
  if (typeof window !== "undefined") {
    if (forceReload) {
      window.location.reload();
    } else {
      window.location.reload();
    }
  }
};
