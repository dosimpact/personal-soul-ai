import { useEffect, useRef } from "react";
import type { RefObject } from "react";

type UseIntersectionObserverOptions = {
  /** 요소가 뷰포트에 노출되었을 때 실행할 콜백 함수 */
  onIntersect: () => void;
  /** IntersectionObserver의 threshold 옵션 (기본값: 0.5) */
  threshold?: number | number[];
  /** IntersectionObserver의 rootMargin 옵션 (기본값: "0px") */
  rootMargin?: string;
  /** 감지 활성화 여부 (기본값: true) */
  enabled?: boolean;
  /** 한 번만 실행할지 여부 (기본값: true) */
  once?: boolean;
};

/**
 * 요소가 뷰포트에 노출되는지 감지하는 훅
 * @param options 옵션 객체
 * @returns ref - 감지할 요소에 연결할 RefObject
 *
 * @example
 * ```tsx
 * const ref = useIntersectionObserver({
 *   onIntersect: () => {
 *     console.log("요소가 뷰포트에 노출되었습니다");
 *   },
 *   threshold: 0.5,
 *   once: true,
 * });
 *
 * return <div ref={ref}>감지할 요소</div>;
 * ```
 */
export function useIntersectionObserver<T extends HTMLElement = HTMLElement>(
  options: UseIntersectionObserverOptions
): RefObject<T | null> {
  const {
    onIntersect,
    threshold = 0.5,
    rootMargin = "0px",
    enabled = true,
    once = true,
  } = options;

  const ref = useRef<T>(null);
  const hasTriggered = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    if (once && hasTriggered.current) return;

    const currentElement = ref.current;
    if (!currentElement) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (once && hasTriggered.current) {
              return;
            }
            onIntersect();
            hasTriggered.current = true;
            if (once) {
              observer.unobserve(currentElement);
            }
          }
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(currentElement);

    return () => {
      observer.unobserve(currentElement);
    };
  }, [onIntersect, threshold, rootMargin, enabled, once]);

  return ref;
}
