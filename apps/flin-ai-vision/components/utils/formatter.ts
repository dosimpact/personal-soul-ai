import dayjs from "@/lib/dayjs";

const formatter = new Intl.NumberFormat("ko-KR");

export function formatNumber(num: number): string {
  return formatter.format(num);
}

export function formatNumberWithSuffix(num: number): string {
  // 10억 이상 (Billion)
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`;
  }

  // 100만 이상 (Million)
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }

  // 1천 이상 (Thousand)
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }

  // 1천 미만은 그대로 표시
  return num.toString();
}

/**
 * 한국어 단위가 포함된 문자열을 숫자로 파싱
 * 예: "구독자 100만명" -> 1000000, "조회수 38만회" -> 380000
 */
export function parseKoreanNumberString(countStr: string): number {
  // 숫자만 추출 (소수점 포함)
  const match = countStr.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;

  const num = Number.parseFloat(match[1]);

  // 단위에 따라 변환
  if (countStr.includes("억")) return Math.round(num * 100000000);
  if (countStr.includes("만")) return Math.round(num * 10000);
  if (countStr.includes("천")) return Math.round(num * 1000);

  return Math.round(num);
}

// ISOString to YYYY-MM-DD
export function formatDate(date: string): string {
  return dayjs(date).format("YYYY-MM-DD");
}
