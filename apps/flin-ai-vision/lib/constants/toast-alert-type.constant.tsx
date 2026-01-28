import { toast } from "@/components/sonnar";
import type { ExternalToast } from "@/components/sonnar";

export type ToastAlertType = {
  message: string | React.ReactNode;
  duration?: number;
  style?: React.CSSProperties;
};

// Record 타입을 사용한 확장 가능한 구조
export const scriptAlertTypes = {
  isSubmitting: {
    message: "요약을 위해 스크립트를 수집하고 있어요.",
    duration: 3000,
    style: { "--width": "min(90vw, 270px)" } as React.CSSProperties,
  },
  isSummaryProcessing: {
    message: " 요약을 진행 중이에요.",
    duration: 3000,
    style: { "--width": "min(90vw, 200px)" } as React.CSSProperties,
  },
  invalidInputEmpty: {
    message: "유튜브 영상 링크를 입력해주세요",
    duration: 3000,
  },
  invalidYoutubeFormat: {
    message: "앗, 유튜브 영상 링크가 아니에요. 유튜브 링크만 입력 가능해요",
    duration: 3000,
    style: { "--width": "min(90vw, 370px)" } as React.CSSProperties,
  },
  noSubtitle: {
    message: "자막이 없어 요약할 수 없어요",
    duration: 3000,
  },
  tooShort: {
    message: "내용이 너무 짧은 영상으로 요약할 수 없어요",
    duration: 3000,
  },
  connectionUnstable: {
    message: "지금 잠시 연결이 불안정해요. 다시 시도해주세요.",
    duration: 3000,
  },
  temporaryError: {
    message:
      "지금은 요약할 수 없어요. 다시 시도 후 동일한 문제가 발생한다면 문의하기 버튼을 통해 문의해주세요.",
    duration: 5000,
  },
  tooLong: {
    message: "요청주신 영상은 1시간 이상으로, 요약 제공이 어려워요",
    duration: 3000,
    style: { "--width": "min(90vw, 330px)" } as React.CSSProperties,
  },
  unsupportedVideo: {
    message: "요약이 불가한 영상이에요",
    duration: 3000,
  },
  notYoutubeLink: {
    message: "앗, 유튜브 영상 링크가 아니에요. 유튜브 URL만 입력 가능해요.",
    duration: 3000,
  },
  dailyLimitExceeded: {
    message: "하루 요약 횟수를 다 쓰셨네요! 내일 횟수가 충전돼요",
    duration: 3000,
  },
  notInterested: {
    message: (
      <span>
        의견을 남겨주셔서 감사합니다. <br />더 나은 서비스를 만들기 위해 추후
        업데이트 시 반영될 수 있도록 최선을 다하겠습니다.
      </span>
    ),
    duration: 3000,
    style: { "--width": "min(90vw, 550px)" } as React.CSSProperties,
  },
  copySuccess: {
    message: "복사되었습니다",
    duration: 2000,
  },
  copyError: {
    message: "복사에 실패했습니다",
    duration: 2000,
  },
} as const satisfies Record<string, ToastAlertType>;

// 타입 추론: scriptAlertTypes의 키 타입
export type ScriptAlertKey = keyof typeof scriptAlertTypes;

// 타입 추론: ScriptAlertTypes 타입 (기존 호환성 유지)
export type ScriptAlertTypes = typeof scriptAlertTypes;

// Toast 헬퍼 함수
export function toastWithAlertType(
  key: ScriptAlertKey,
  options?: Omit<ExternalToast, "duration" | "style"> & {
    type?: "success" | "error" | "warning" | "info" | "loading";
  }
) {
  const alertType = scriptAlertTypes[key];
  const toastOptions = {
    duration: alertType.duration,
    ...("style" in alertType && alertType.style
      ? { style: alertType.style }
      : {}),
    ...options,
  };

  // 타입이 지정된 경우 해당 타입의 toast 함수 사용
  if (options?.type === "success") {
    return toast.success(alertType.message, toastOptions);
  }
  if (options?.type === "error") {
    return toast.error(alertType.message, toastOptions);
  }
  if (options?.type === "warning") {
    return toast.warning(alertType.message, toastOptions);
  }
  if (options?.type === "info") {
    return toast.info(alertType.message, toastOptions);
  }
  if (options?.type === "loading") {
    return toast.loading(alertType.message, toastOptions);
  }

  // 기본 toast 사용
  return toast(alertType.message, toastOptions);
}
