"use client";

import { useIsMobile } from "@/components/hooks/use-mobile";
import { useEffect } from "react";

export function MobileViewportControl() {
  const isMobile = useIsMobile();

  useEffect(() => {
    // 모바일 환경에서만 실행
    if (isMobile) {
      // 기존 viewport 메타 태그 찾기
      const viewportMeta = document.querySelector('meta[name="viewport"]');

      if (viewportMeta) {
        // 확대/축소 제한 설정으로 업데이트
        viewportMeta.setAttribute(
          "content",
          "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        );
      }

      // 터치 이벤트와 제스처 이벤트 제한 추가
      const preventZoom = (e: TouchEvent) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      };

      document.addEventListener("touchmove", preventZoom, { passive: false });
      document.addEventListener("touchstart", preventZoom, { passive: false });

      return () => {
        // 컴포넌트 언마운트 시 이벤트 리스너 제거
        document.removeEventListener("touchmove", preventZoom);
        document.removeEventListener("touchstart", preventZoom);
      };
    }
  }, [isMobile]);

  // 이 컴포넌트는 UI를 렌더링하지 않음
  return null;
}
