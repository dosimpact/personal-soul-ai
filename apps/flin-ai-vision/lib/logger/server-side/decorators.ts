import "server-only";
import { logger } from "./logger";

/**
 * 함수를 try-catch로 감싸는 데코레이터 (클래스 메서드용)
 * - 함수 실행 시작 시: logger.info 호출
 * - 에러 발생 시: logger.error 호출 후 에러 재발생
 */
export function TryCatch(
  target: unknown,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const originalMethod = descriptor.value;

  descriptor.value = async function (...args: unknown[]) {
    const className = target?.constructor?.name || "Unknown";
    const methodName = `${className}.${propertyKey}`;

    try {
      const result = await originalMethod.apply(this, args);
      logger.info(`${methodName} 성공`, { args });
      return result;
    } catch (error) {
      logger.error(`${methodName} 실패`, error, { args });
      throw error;
    }
  };

  return descriptor;
}
