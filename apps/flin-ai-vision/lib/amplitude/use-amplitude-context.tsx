"use client";
import { useSession } from "@/containers/auth/providers/session-context";
import { amplitudeLogger } from "@/lib/amplitude/logger";
import { getBaseProperties } from "@/lib/amplitude/environment";
import { useEffect } from "react";

export const LoggingPageView = ({
  pageName,
  children,
}: {
  pageName: string;
  children: React.ReactNode;
}) => {
  const { user } = useSession();
  const userId = user?.id;
  const userIp = user?.user_metadata?.full_name;

  useEffect(() => {
    amplitudeLogger.logPageView(pageName, {
      userId,
      userIp,
    });
  }, [pageName, userId, userIp]);

  return <>{children}</>;
};

export const useLogger = () => {
  const { user } = useSession();
  const userId = user?.id;
  const userIp = user?.user_metadata?.full_name;
  const baseProperties = getBaseProperties();

  const onClickLogging = (name: string, options?: Record<string, unknown>) => {
    amplitudeLogger.logClick(name, {
      userId,
      userIp,
      ...baseProperties,
      ...options,
    });
  };

  const onEventLogging = (
    eventName: string,
    options?: Record<string, unknown>
  ) => {
    amplitudeLogger.logEvent(eventName, {
      userId,
      userIp,
      ...baseProperties,
      ...options,
    });
  };

  const onImpressionLogging = (
    name: string,
    options?: Record<string, unknown>
  ) => {
    amplitudeLogger.logImpression(name, {
      userId,
      userIp,
      ...baseProperties,
      ...options,
    });
  };

  return {
    onClickLogging,
    onEventLogging,
    onImpressionLogging,
    environmentInfo: amplitudeLogger.getEnvironmentInfo(),
  };
};

export const AmplitudeContext = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user } = useSession();
  const userId = user?.id;
  const userIp = user?.user_metadata?.full_name;

  useEffect(() => {
    amplitudeLogger.init();
  }, []);

  // login page level의 logger HOC
  useEffect(() => {
    if (userId) {
      amplitudeLogger.setLoginUser(userId);
    } else {
      // 비로그인 사용자에 대해서도 고유 식별자 설정
      amplitudeLogger.unsetLoginUser();
    }
  }, [userId]);

  return <>{children}</>;
};
