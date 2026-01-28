import "server-only";

/**
 * Sentry Logger (Server-side)
 *
 * 서버 환경에서 동작하는 Sentry 로거
 * BFF(Backend For Frontend), Server Actions, API Routes, Edge에서 사용합니다.
 * console.log 대신 Sentry로 로그를 전송합니다.
 */

import * as Sentry from "@sentry/nextjs";

class ServerLogger {
  private formatMessage(
    level: string,
    message: string,
    meta?: unknown
  ): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : "";

    return `[${timestamp}] [${level}] ${message}${metaStr}`;
  }

  info(message: string, meta?: unknown): void {
    const formattedMessage = this.formatMessage("INFO", message, meta);
    console.log(formattedMessage);

    const metaObj = meta && typeof meta === "object" ? meta : {};

    // Sentry에 breadcrumb으로 기록
    Sentry.addBreadcrumb({
      level: "info",
      message,
      data: metaObj,
    });
  }

  warn(message: string, meta?: unknown): void {
    const formattedMessage = this.formatMessage("WARN", message, meta);
    console.warn(formattedMessage);

    const metaObj = meta && typeof meta === "object" ? meta : {};

    // Sentry에 breadcrumb으로 기록
    Sentry.addBreadcrumb({
      level: "warning",
      message,
      data: metaObj,
    });
  }

  error(message: string, error?: unknown, meta?: unknown): void {
    const errorDetails =
      error instanceof Error
        ? { name: error.name, message: error.message, stack: error.stack }
        : error;

    const metaObj = meta && typeof meta === "object" ? meta : {};

    // meta 객체 안에 error가 있는 경우 처리 (API routes 호환성)
    let actualError: Error | undefined =
      error instanceof Error ? error : undefined;

    if (!actualError && metaObj && typeof metaObj === "object") {
      const metaError = (metaObj as Record<string, unknown>).error;
      if (metaError instanceof Error) {
        actualError = metaError;
      }
    }

    const formattedMessage = this.formatMessage("ERROR", message, {
      error: errorDetails,
      ...metaObj,
    });
    console.error(formattedMessage);

    // Sentry에 에러로 전송
    if (actualError) {
      Sentry.withScope((scope) => {
        scope.setLevel("error");
        scope.setTag("logger", "sentry-logger-server");
        scope.setExtra("message", message);
        Object.entries(metaObj).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
        Sentry.captureException(actualError);
      });
    } else {
      // Error 객체가 아닌 경우 메시지로 전송
      Sentry.withScope((scope) => {
        scope.setLevel("error");
        scope.setTag("logger", "sentry-logger-server");
        scope.setExtra("error", errorDetails);
        Object.entries(metaObj).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
        Sentry.captureMessage(message);
      });
    }
  }
}

export const logger = new ServerLogger();
