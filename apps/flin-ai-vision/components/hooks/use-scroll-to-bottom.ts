import { type RefObject, useEffect, useRef } from "react";

/**
 * 컨테이너의 내용이 변경될 때마다 자동으로 맨 아래로 스크롤하는 훅
 * @template T HTML 요소 타입
 * @returns [containerRef, endRef] 컨테이너와 끝점에 대한 ref 배열
 */
export function useScrollToBottom<T extends HTMLElement>(): [
  RefObject<T | null>,
  RefObject<T | null>,
] {
  const containerRef = useRef<T>(null); // 스크롤할 컨테이너 요소에 대한 ref
  const endRef = useRef<T>(null); // 스크롤 위치의 끝점을 나타내는 요소에 대한 ref

  useEffect(() => {
    const container = containerRef.current;
    const end = endRef.current;

    if (container && end) {
      const observer = new MutationObserver(() => {
        end.scrollIntoView({ behavior: "instant", block: "end" });
      });

      observer.observe(container, {
        childList: true, // 자식 요소 추가/제거 감지
        subtree: true, // 모든 하위 트리 변경 감지
        attributes: true, // 속성 변경 감지
        characterData: true, // 텍스트 내용 변경 감지
      });

      return () => observer.disconnect();
    }
  }, []);

  return [containerRef, endRef];
}
