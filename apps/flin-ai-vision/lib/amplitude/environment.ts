export type Environment = "local" | "staging" | "production" | "server";

// 환경 정보 감지
export const getEnvironment = (): Environment => {
  if (typeof window === "undefined") return "server";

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

// 기본 추적 속성 생성
export const getBaseProperties = () => {
  const environment = getEnvironment();

  return {
    environment,
    timestamp: new Date().toISOString(),
    user_agent: typeof window !== "undefined" ? navigator.userAgent : "server",
    url: typeof window !== "undefined" ? window.location.href : "",
    hostname: typeof window !== "undefined" ? window.location.hostname : "",
    is_development: environment === "local" || environment === "staging",
    is_production: environment === "production",
  };
};

// 환경별 설정
export const getEnvironmentConfig = () => {
  const environment = getEnvironment();
  
  // 환경 변수로 추적 활성화/비활성화 제어 가능
  const enableTracking = process.env.NEXT_PUBLIC_AMPLITUDE_ENABLE_TRACKING === "true" ? true : environment !== "local"

  console.log("[Amplitude] enableTracking", enableTracking);

  return {
    environment,
    debugMode: environment === "local",
    enableTracking,
    logToConsole: environment === "local" || environment === "staging",
  };
};
