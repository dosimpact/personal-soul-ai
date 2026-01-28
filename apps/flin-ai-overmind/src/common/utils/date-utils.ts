import * as dayjs from "dayjs";
import * as utc from "dayjs/plugin/utc";
import * as timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

dayjs.tz.setDefault("UTC");

/**
 * 날짜 문자열을 Date 객체로 변환합니다.
 * @param dateString - 변환할 날짜 문자열 (YYYY-MM-DD 형식)
 * @returns 변환된 Date 객체 또는 null (변환 실패 시)
 * @example
 * parseDateStringToDate("2025-05-24") // Date 객체 반환
 * parseDateStringToDate("invalid") // null 반환
 */
export const parseDateStringToDate = (dateString: string): Date | null => {
  if (!dateString || typeof dateString !== "string") {
    return null;
  }

  // YYYYMMDD 형식 처리 (예: "20251031") - KST 기준으로 해석
  if (/^\d{8}$/.test(dateString)) {
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);
    const formattedDate = `${year}-${month}-${day}`;
    const parsedDate = dayjs.tz(formattedDate, "Asia/Seoul");
    if (parsedDate.isValid()) {
      return parsedDate.toDate();
    }
  }

  // 다양한 형식 지원
  const formats = [
    /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, // YYYY-MM-DDTHH:mm:ss
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/, // ISO 8601
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, // ISO 8601 without milliseconds
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/, // ISO 8601 with timezone
  ];

  const isValidFormat = formats.some((format) => format.test(dateString));

  if (isValidFormat) {
    const parsedDate = dayjs.tz(dateString, "UTC");

    if (parsedDate.isValid()) {
      return parsedDate.toDate();
    }
  }

  // 마지막 시도: JavaScript Date 생성자 사용
  const fallbackDate = new Date(dateString);
  if (!Number.isNaN(fallbackDate.getTime())) {
    return fallbackDate;
  }

  return null;
};

export default dayjs;
