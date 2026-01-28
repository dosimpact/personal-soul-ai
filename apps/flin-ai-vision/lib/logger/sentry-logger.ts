/**
 * Sentry Logger (Client-side)
 *
 * 클라이언트 환경에서 동작하는 Sentry 로거
 * Client Components에서 사용합니다.
 */

import * as Sentry from "@sentry/nextjs";

type Environment = "local" | "staging" | "production";

/**
 * 현재 환경 감지
 */
const getEnvironment = (): Environment => {
  if (typeof window === "undefined") return "production";

  const hostname = window.location.hostname;

  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.includes("localhost")
  ) {
    return "local";
  }

  if (hostname.includes("staging") || hostname.includes("dev")) {
    return "staging";
  }

  return "production";
};

class SentryLogger {
  private getEnvironment(): Environment {
    return getEnvironment();
  }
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

    // Sentry에 breadcrumb으로 기록
    Sentry.addBreadcrumb({
      level: "info",
      message,
      data: {
        environment: this.getEnvironment(),
        ...(meta && typeof meta === "object" ? meta : { meta }),
      },
    });
  }

  warn(message: string, meta?: unknown): void {
    const formattedMessage = this.formatMessage("WARN", message, meta);
    console.warn(formattedMessage);

    // Sentry에 breadcrumb으로 기록
    Sentry.addBreadcrumb({
      level: "warning",
      message,
      data: {
        environment: this.getEnvironment(),
        ...(meta && typeof meta === "object" ? meta : { meta }),
      },
    });
  }

  error(message: string, error?: unknown, meta?: unknown): void {
    const errorDetails =
      error instanceof Error
        ? { name: error.name, message: error.message, stack: error.stack }
        : error;

    const metaObj = meta && typeof meta === "object" ? meta : {};
    const formattedMessage = this.formatMessage("ERROR", message, {
      error: errorDetails,
      ...metaObj,
    });
    console.error(formattedMessage);

    // Sentry에 에러로 전송
    const environment = this.getEnvironment();

    if (error instanceof Error) {
      Sentry.withScope((scope) => {
        scope.setLevel("error");
        scope.setTag("logger", "sentry-logger-client");
        scope.setTag("environment", environment);
        scope.setExtra("message", message);
        scope.setExtra("environment", environment);
        Object.entries(metaObj).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
        Sentry.captureException(error);
      });
    } else {
      // Error 객체가 아닌 경우 메시지로 전송
      Sentry.withScope((scope) => {
        scope.setLevel("error");
        scope.setTag("logger", "sentry-logger-client");
        scope.setTag("environment", environment);
        scope.setExtra("error", errorDetails);
        scope.setExtra("environment", environment);
        Object.entries(metaObj).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
        Sentry.captureMessage(message);
      });
    }
  }
}

export const sentryLogger = new SentryLogger();
