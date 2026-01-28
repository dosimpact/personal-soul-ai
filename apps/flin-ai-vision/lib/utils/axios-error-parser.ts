import type { AxiosError } from "axios";

/**
 * Axios 에러에서 중요한 정보만 추출하는 인터페이스
 */
export interface ParsedAxiosError {
  /** 에러 메시지 */
  message: string;
  /** HTTP 상태 코드 */
  statusCode?: number;
  /** HTTP 메서드 */
  method?: string;
  /** 전체 URL (baseURL + url) */
  url?: string;
  /** API 경로 (baseURL 제외) */
  path?: string;
  /** 쿼리 파라미터 */
  queryParams?: Record<string, string>;
  /** 요청 바디 */
  requestBody?: unknown;
  /** 응답 데이터 */
  responseData?: unknown;
  /** 응답 메시지 (응답 데이터의 message 필드) */
  responseMessage?: string;
}

/**
 * Axios 에러를 파싱하여 중요한 정보만 추출합니다.
 *
 * @param error - AxiosError 인스턴스
 * @returns 파싱된 에러 정보
 *
 * @example
 * ```ts
 * try {
 *   await axios.get('/api/users');
 * } catch (error) {
 *   if (error instanceof AxiosError) {
 *     const parsed = parseAxiosError(error);
 *     console.log(parsed);
 *     // {
 *     //   message: "Request failed with status code 404",
 *     //   statusCode: 404,
 *     //   method: "GET",
 *     //   url: "https://api.example.com/api/users",
 *     //   path: "/api/users",
 *     //   responseMessage: "User not found"
 *     // }
 *   }
 * }
 * ```
 */
export function parseAxiosError(error: AxiosError): ParsedAxiosError {
  const result: ParsedAxiosError = {
    message: error.message || "Unknown error",
  };

  // HTTP 메서드 추출
  if (error.config?.method) {
    result.method = error.config.method.toUpperCase();
  }

  // URL 정보 추출
  if (error.config) {
    const baseURL = error.config.baseURL || "";
    const url = error.config.url || "";
    const fullUrl = baseURL ? `${baseURL}${url}` : url;

    result.url = fullUrl;
    result.path = url;

    // 쿼리 파라미터 파싱
    try {
      const urlObj = new URL(fullUrl);
      const queryParams: Record<string, string> = {};
      urlObj.searchParams.forEach((value, key) => {
        queryParams[key] = value;
      });
      if (Object.keys(queryParams).length > 0) {
        result.queryParams = queryParams;
      }
    } catch {
      // URL 파싱 실패 시 무시 (상대 경로일 수 있음)
    }

    // 요청 바디 추출
    if (error.config.data !== undefined) {
      try {
        // 문자열인 경우 JSON 파싱 시도
        if (typeof error.config.data === "string") {
          result.requestBody = JSON.parse(error.config.data);
        } else {
          result.requestBody = error.config.data;
        }
      } catch {
        // JSON 파싱 실패 시 원본 문자열 유지
        result.requestBody = error.config.data;
      }
    }
  }

  // 응답 정보 추출
  if (error.response) {
    result.statusCode = error.response.status;

    // 응답 데이터 추출
    if (error.response.data) {
      result.responseData = error.response.data;

      // 응답 데이터에서 message 필드 추출
      if (
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "message" in error.response.data
      ) {
        result.responseMessage = String(error.response.data.message);
      }
    }
  }

  // 응답이 없는 경우에도 상태 코드가 있으면 추출 (예: 네트워크 에러)
  if (!result.statusCode && error.code) {
    result.message = `${result.message} (${error.code})`;
  }

  return result;
}

/**
 * Axios 에러를 간단한 문자열로 포맷팅합니다.
 *
 * @param error - AxiosError 인스턴스
 * @returns 포맷팅된 에러 문자열
 *
 * @example
 * ```ts
 * try {
 *   await axios.get('/api/users');
 * } catch (error) {
 *   if (error instanceof AxiosError) {
 *     console.log(formatAxiosError(error));
 *     // "GET /api/users - 404: User not found"
 *   }
 * }
 * ```
 */
export function formatAxiosError(error: AxiosError): string {
  const parsed = parseAxiosError(error);

  const parts: string[] = [];

  if (parsed.method && parsed.path) {
    parts.push(`${parsed.method} ${parsed.path}`);
  } else if (parsed.url) {
    parts.push(parsed.url);
  }

  if (parsed.statusCode) {
    parts.push(`- ${parsed.statusCode}`);
  }

  if (parsed.responseMessage) {
    parts.push(`: ${parsed.responseMessage}`);
  } else if (parsed.message) {
    parts.push(`: ${parsed.message}`);
  }

  return parts.join(" ");
}

