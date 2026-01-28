import "server-only";
import { logger } from "./logger";

/**
 * 일반 함수를 logger 로 감싸는 래퍼 함수
 */
export function withLogger<T extends (...args: any[]) => any>(
  fn: T,
  fnName?: string
): T {
  return (async (...args: Parameters<T>) => {
    const name = fnName || fn.name || "anonymous";

    try {
      logger.info(`${name} 시작`, { args });
      const result = await fn(...args);
      logger.info(`${name} 완료`);
      return result;
    } catch (error) {
      logger.error(`${name} 실행 중 에러 발생`, error?.message, { args });
      throw error;
    }
  }) as T;
}
