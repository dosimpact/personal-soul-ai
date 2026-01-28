/**
 * JSON 필드를 파싱하여 string array로 변환하는 유틸 함수
 * @param value - 파싱할 값 (string | unknown)
 * @returns string[] - 파싱된 배열 또는 빈 배열
 */
export function parseJsonArray(value: unknown): string[] {
  if (!value) {
    return [];
  }

  try {
    // 이미 배열인 경우
    if (Array.isArray(value)) {
      return value.map((item) => String(item));
    }

    // 문자열인 경우 JSON 파싱
    if (typeof value === "string") {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
    }

    // 그 외의 경우 빈 배열 반환
    return [];
  } catch (error) {
    console.warn("JSON 파싱 오류:", error);
    return [];
  }
}
