import * as amplitude from "@amplitude/analytics-browser";
import { getBaseProperties, getEnvironmentConfig } from "./environment";

const AMPLITUDE_API_KEY = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY || "";

// 비로그인 사용자용 고유 식별자 생성 및 관리
const ANONYMOUS_USER_KEY = "amplitude_anonymous_user_id";

class AmplitudeLogger {
  private config = getEnvironmentConfig();

  // 비로그인 사용자용 고유 ID 생성 또는 가져오기
  private getOrCreateAnonymousUserId(): string {
    if (typeof window === "undefined") {
      return "server-side-anonymous";
    }

    let anonymousId = localStorage.getItem(ANONYMOUS_USER_KEY);

    if (!anonymousId) {
      // UUID v4 생성
      anonymousId = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          const r = (Math.random() * 16) | 0;
          const v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }
      );

      localStorage.setItem(ANONYMOUS_USER_KEY, anonymousId);

      if (this.config.logToConsole) {
        console.log("Created new anonymous user ID:", anonymousId);
      }
    }

    return anonymousId;
  }

  init() {
    if (AMPLITUDE_API_KEY && this.config.enableTracking) {
      // 비로그인 사용자용 고유 ID 설정
      const anonymousId = this.getOrCreateAnonymousUserId();

      amplitude.init(AMPLITUDE_API_KEY, anonymousId, {
        defaultTracking: {
          sessions: true,
          pageViews: true,
          formInteractions: true,
          fileDownloads: true,
        },
      });

      if (this.config.logToConsole) {
        console.log(
          `Amplitude initialized for ${this.config.environment} environment with anonymous ID: ${anonymousId}`
        );
      }
    }
  }

  // user id기반 로깅, 중복로그 제거에 사용
  setLoginUser(userId: string) {
    if (this.config.logToConsole) {
      console.log("setUserId", userId, this.config.environment);
    }

    if (this.config.enableTracking) {
      // 디바이스 ID를 명시적으로 설정하여 일관성 유지
      const anonymousId = this.getOrCreateAnonymousUserId();
      amplitude.setDeviceId(anonymousId);
      amplitude.setUserId(userId);
    }
  }

  unsetLoginUser() {
    if (this.config.logToConsole) {
      console.log("unsetLoginUser", this.config.environment);
    }

    if (this.config.enableTracking) {
      // 비로그인 사용자로 돌아갈 때 기존 anonymous ID 유지
      const anonymousId = this.getOrCreateAnonymousUserId();
      amplitude.setUserId(null);
      amplitude.setDeviceId(anonymousId);
    }
  }

  // 페이지 뷰 로깅
  logPageView(page: string, options?: Record<string, unknown>) {
    const eventData = {
      ...getBaseProperties(),
      page_name: page,
      ...options,
    };

    if (this.config.logToConsole) {
      console.log(`PageView:${page}`, eventData);
    }

    if (this.config.enableTracking) {
      amplitude.track(`PageView:${page}`, eventData);
    }
  }

  // 클릭 로깅
  logClick(name: string, options?: Record<string, unknown>) {
    const eventData = {
      ...getBaseProperties(),
      button_name: name,
      ...options,
    };

    if (this.config.logToConsole) {
      console.log(`Click:${name}`, eventData);
    }

    if (this.config.enableTracking) {
      amplitude.track(`Click:${name}`, eventData);
    }
  }

  // Impression 로깅
  logImpression(name: string, options?: Record<string, unknown>) {
    const eventData = {
      ...getBaseProperties(),
      component_name: name,
      ...options,
    };

    if (this.config.logToConsole) {
      console.log(`Impression:${name}`, eventData);
    }

    if (this.config.enableTracking) {
      amplitude.track(`Impression:${name}`, eventData);
    }
  }

  // 커스텀 이벤트 로깅
  logEvent(eventName: string, options?: Record<string, unknown>) {
    const eventData = {
      ...getBaseProperties(),
      ...options,
    };

    if (this.config.logToConsole) {
      console.log(`Event:${eventName}`, eventData);
    }

    if (this.config.enableTracking) {
      amplitude.track(eventName, eventData);
    }
  }

  // 환경 정보 확인 메서드
  getEnvironmentInfo() {
    return {
      ...this.config,
      baseProperties: getBaseProperties(),
    };
  }
}

export const amplitudeLogger = new AmplitudeLogger();
