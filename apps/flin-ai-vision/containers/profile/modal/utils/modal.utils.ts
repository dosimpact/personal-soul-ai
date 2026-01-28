import type { ModalType } from "../types/modal.types";

/**
 * 모달 열기/닫기 애니메이션 관련 유틸리티
 */
export const modalAnimations = {
  // 페이드인/아웃 지속시간
  duration: 200,

  // CSS 클래스명
  classes: {
    enter: "animate-in fade-in duration-200",
    exit: "animate-out fade-out duration-200",
    backdrop: "backdrop-blur-sm bg-black/50",
    content: "animate-in zoom-in-95 duration-200",
  },
};

/**
 * 모달 타입별 설정
 */
export const modalConfigs = {
  job: {
    title: "직무 변경",
    description: "직무 맞춤 콘텐츠를 추천해드릴게요.",
    width: "w-full max-w-md",
    height: "h-auto max-h-[80vh]",
  },
  interests: {
    title: "관심사 변경하기",
    description: "3~6개 선택해주세요. 딱 맞는 컨텐츠를 보여드릴게요.",
    width: "w-full max-w-lg",
    height: "h-auto max-h-[80vh]",
  },
} as const;

/**
 * 모달 타입에 따른 설정 가져오기
 */
export function getModalConfig(type: ModalType) {
  if (!type || !(type in modalConfigs)) {
    return {
      title: "",
      description: "",
      width: "w-full max-w-md",
      height: "h-auto max-h-[80vh]",
    };
  }
  return modalConfigs[type];
}

/**
 * ESC 키로 모달 닫기 처리
 */
export function handleEscapeKey(event: KeyboardEvent, onClose: () => void) {
  if (event.key === "Escape") {
    onClose();
  }
}

/**
 * 모달 외부 클릭으로 닫기 처리
 */
export function handleBackdropClick(
  event: React.MouseEvent,
  onClose: () => void
) {
  if (event.target === event.currentTarget) {
    onClose();
  }
}

/**
 * 모달 열림/닫힘 상태에 따른 body 스크롤 제어
 */
export function toggleBodyScroll(isOpen: boolean) {
  if (isOpen) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "unset";
  }
}

/**
 * 모달 포커스 관리
 */
export function manageModalFocus(modalRef: React.RefObject<HTMLDivElement | null>) {
  const focusableElements = modalRef.current?.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  if (focusableElements && focusableElements.length > 0) {
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[
      focusableElements.length - 1
    ] as HTMLElement;

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key === "Tab") {
        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            event.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            event.preventDefault();
          }
        }
      }
    };

    document.addEventListener("keydown", handleTabKey);

    // 초기 포커스 설정
    firstElement.focus();

    return () => {
      document.removeEventListener("keydown", handleTabKey);
    };
  }
}
