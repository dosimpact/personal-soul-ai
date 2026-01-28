import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(timezone);
dayjs.extend(utc);
dayjs.extend(customParseFormat);

const browserTimezone = dayjs.tz.guess();

// 현지 사업장 타임존 설정 (예시: Asia/Taipei)
const TIMEZONE = browserTimezone;

// dayjs는 여러 포맷을 배열로 받으면 순서대로 파싱을 시도합니다.
const DATE_FORMATS = [
  "YYYY-MM-DD HH:mm:ss", // "2020-12-20 15:15:12"
  "YYYY-MM-DD", // "2020-12-20"
];

type DayjsInput = string | number | Date | Dayjs | null | undefined;

/**
 * 마켓 설정에 따른 타임존을 적용한 Dayjs 객체를 반환합니다.
 * 타임존 정보가 없는 문자열은 'Asia/Taipei'를 기준으로 해석합니다.
 *
 * @param date - dayjs 생성자에 전달할 인자 (날짜/시간 문자열, Date 객체, Unix timestamp 등)
 * @returns 타임존이 적용된 Dayjs 객체
 */
export function dayjsTz(date?: DayjsInput): Dayjs {
  const timezone = TIMEZONE as string | undefined;

  // 타임존 설정이 없는 경우 (로컬 또는 기본 설정 사용)
  if (!timezone) {
    return dayjs(date);
  }

  // 1) 인자 없음 또는 null/undefined: 현재 시각을 마켓 타임존으로 표시
  if (date === undefined || date === null) {
    return dayjs().tz(timezone);
  }

  // 2) 문자열 인자 처리
  if (typeof date === "string") {
    // 타임존 정보가 포함된 문자열인지 확인 (Z, GMT, +09:00 등이 포함된 ISO/GMT 문자열)
    // 이 경우, dayjs는 문자열을 UTC로 해석 후 tz()를 통해 TIMEZONE으로 변환합니다.
    if (/(Z|[+-]\d{2}(:?\d{2})?|GMT)/i.test(date)) {
      return dayjs.tz(date, timezone);
    }

    // 타임존 정보가 없는 문자열 ("2020-12-20", "2020-12-20 15:15:12" 등)
    // - dayjs.tz(string, formats, timezone)를 사용하여 해당 타임존 기준으로 해석(parse)합니다.
    // - customParseFormat 플러그인이 필요합니다.
    return dayjs.tz(date, DATE_FORMATS[1], timezone);
  }

  // 3) Date 객체, Dayjs 객체, 숫자 (timestamp) 등의 인자 처리
  // - dayjs로 생성 후 .tz()를 적용하여 해당 타임존으로 변환합니다.
  return dayjs(date).tz(timezone);
}

export function formatDate(date: string | Date): string {
  return dayjsTz(date).format("YYYY-MM-DD");
}

export function formatDateTime(date: string | Date): string {
  return dayjsTz(date).format("YYYY-MM-DD HH:mm:ss");
}

export function formatUploadDate(dateString: string): string {
  // YYYYMMDD 형식 처리 (예: "20251031")
  if (/^\d{8}$/.test(dateString)) {
    const year = dateString.substring(0, 4);
    const month = dateString.substring(4, 6);
    const day = dateString.substring(6, 8);

    return `${year}-${month}-${day}`;
  }

  // YYYY-MM-DD 형식 처리 (예: "2025-11-11")
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return formatDate(dateString);
  }

  return "-";
}

/**
 * YYYY-MM-DD 형식의 날짜 문자열을 한국 시간대(Asia/Seoul, UTC+9)의 자정(00:00:00)으로 변환하여 ISO 문자열로 반환합니다.
 * 예: "2025-11-23" -> "2025-11-23T00:00:00+09:00"
 *
 * @param dateString - YYYY-MM-DD 형식의 날짜 문자열
 * @returns 한국 시간대 기준 자정의 ISO 문자열, null이면 null 반환
 */
export function formatDateToKST(
  dateString: string | null | undefined
): string | null {
  if (!dateString) {
    return null;
  }

  // YYYY-MM-DD 형식 검증
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  // 한국 시간대(Asia/Seoul) 기준으로 날짜를 자정(00:00:00)으로 설정
  const kstDate = dayjs
    .tz(dateString, "YYYY-MM-DD", "Asia/Seoul")
    .startOf("day");

  // ISO 문자열로 변환 (타임존 정보 포함)
  return kstDate.toISOString();
}

export default dayjs;
