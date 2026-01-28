"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { amplitudeLogger } from "./logger";
import { getBaseProperties } from "./environment";

interface LoggerComponentProps {
  children: ReactNode;
  eventName: string;
  eventOptions?: Record<string, unknown>;
  className?: string;
}

/**
 * ImpressionLogger: 컴포넌트가 뷰포트에 보일 때 impression 이벤트를 기록하는 컴포넌트
 */
export const ImpressionLogger: React.FC<LoggerComponentProps> = ({
  children,
  eventName,
  eventOptions = {},
  className,
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const hasLogged = useRef(false);

  useEffect(() => {
    const currentElement = elementRef.current;
    if (!currentElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasLogged.current) {
            amplitudeLogger.logImpression(eventName, {
              ...getBaseProperties(),
              intersection_ratio: entry.intersectionRatio,
              ...eventOptions,
            });
            hasLogged.current = true;
          }
        }
      },
      {
        threshold: 0.5, // 50% 이상 보일 때 트리거
        rootMargin: "0px",
      },
    );

    observer.observe(currentElement);

    return () => {
      observer.unobserve(currentElement);
    };
  }, [eventName, eventOptions]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

/**
 * ClickLogger: 하위 요소 클릭 시 click 이벤트를 기록하는 컴포넌트
 */
export const ClickLogger: React.FC<LoggerComponentProps> = ({
  children,
  eventName,
  eventOptions = {},
  className,
}) => {
  const handleClick = (event: React.MouseEvent) => {
    amplitudeLogger.logClick(eventName, {
      ...getBaseProperties(),
      target: (event.target as HTMLElement)?.tagName?.toLowerCase(),
      timestamp: new Date().toISOString(),
      ...eventOptions,
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      amplitudeLogger.logClick(eventName, {
        ...getBaseProperties(),
        target: (event.target as HTMLElement)?.tagName?.toLowerCase(),
        timestamp: new Date().toISOString(),
        triggerType: "keyboard",
        ...eventOptions,
      });
    }
  };

  return (
    <div
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={className}
      role="button"
      tabIndex={0}
    >
      {children}
    </div>
  );
};

/**
 * CombinedLogger: impression과 click을 모두 트래킹하는 컴포넌트
 */
interface CombinedLoggerProps {
  children: ReactNode;
  impressionEventName: string;
  clickEventName: string;
  impressionOptions?: Record<string, unknown>;
  clickOptions?: Record<string, unknown>;
  className?: string;
}

export const CombinedLogger: React.FC<CombinedLoggerProps> = ({
  children,
  impressionEventName,
  clickEventName,
  impressionOptions = {},
  clickOptions = {},
  className,
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const hasLoggedImpression = useRef(false);

  useEffect(() => {
    const currentElement = elementRef.current;
    if (!currentElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasLoggedImpression.current) {
            amplitudeLogger.logImpression(impressionEventName, {
              ...getBaseProperties(),
              intersection_ratio: entry.intersectionRatio,
              ...impressionOptions,
            });
            hasLoggedImpression.current = true;
          }
        }
      },
      {
        threshold: 0.5,
        rootMargin: "0px",
      },
    );

    observer.observe(currentElement);

    return () => {
      observer.unobserve(currentElement);
    };
  }, [impressionEventName, impressionOptions]);

  const handleClick = (event: React.MouseEvent) => {
    amplitudeLogger.logClick(clickEventName, {
      ...getBaseProperties(),
      target: (event.target as HTMLElement)?.tagName?.toLowerCase(),
      timestamp: new Date().toISOString(),
      ...clickOptions,
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      amplitudeLogger.logClick(clickEventName, {
        ...getBaseProperties(),
        target: (event.target as HTMLElement)?.tagName?.toLowerCase(),
        timestamp: new Date().toISOString(),
        triggerType: "keyboard",
        ...clickOptions,
      });
    }
  };

  return (
    <div
      ref={elementRef}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={className}
      role="button"
      tabIndex={0}
    >
      {children}
    </div>
  );
};
