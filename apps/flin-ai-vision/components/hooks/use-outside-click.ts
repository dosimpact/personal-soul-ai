import { useEffect, useRef } from "react";
import type { RefObject } from "react";

type UseOutsideClickOptions = {
  /** 외부 클릭 감지 활성화 여부 (기본값: true) */
  enabled?: boolean;
  /** 예외로 처리할 요소의 ref 배열 */
  excludeRefs?: RefObject<HTMLElement | null>[];
  /** 이벤트 타입 (기본값: ['mousedown', 'touchstart']) */
  eventTypes?: Array<"mousedown" | "mouseup" | "touchstart" | "touchend">;
};

/**
 * 특정 요소 외부 클릭을 감지하는 훅
 * @param callback 외부 클릭 시 실행할 콜백 함수
 * @param options 부가 옵션
 * @returns ref - 감지할 요소에 연결할 RefObject
 *
 * @example
 * ```tsx
 * const { isOpen, setIsOpen } = useState(false);
 * const ref = useOutsideClick(() => setIsOpen(false), { enabled: isOpen });
 *
 * return (
 *   <div ref={ref}>
 *     // 이 요소 외부 클릭 시 setIsOpen(false) 호출
 *   </div>
 * );
 * ```
 */
export function useOutsideClick<T extends HTMLElement = HTMLElement>(
  callback: () => void,
  options: UseOutsideClickOptions = {},
): RefObject<T | null> {
  const {
    enabled = true,
    excludeRefs = [],
    eventTypes = ["mousedown", "touchstart"],
  } = options;

  const ref = useRef<T>(null);

  useEffect(() => {
    if (!enabled) return;

    // 핸들러 함수: 클릭된 요소가 ref 요소 외부인지 확인
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;

      // ref 요소 내부인지 확인
      if (ref.current?.contains(target)) {
        return;
      }

      // 제외할 refs 중 하나라도 포함하는지 확인
      const isExcluded = excludeRefs.some((excludeRef) =>
        excludeRef.current?.contains(target),
      );

      if (isExcluded) {
        return;
      }

      callback();
    };

    // 이벤트 리스너 등록
    for (const eventType of eventTypes) {
      document.addEventListener(eventType, handleClickOutside as EventListener);
    }

    // 클린업 함수: 이벤트 리스너 제거
    return () => {
      for (const eventType of eventTypes) {
        document.removeEventListener(
          eventType,
          handleClickOutside as EventListener,
        );
      }
    };
  }, [callback, enabled, excludeRefs, eventTypes]);

  return ref;
}
