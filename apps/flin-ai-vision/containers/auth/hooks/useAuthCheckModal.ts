"use client";

import { useCallback, useState } from "react";
import { useAuthModalStore } from "@/containers/modals/store/auth-modal-store";
import { useAuth } from "@/containers/auth/hooks/useAuth";

interface AlertDialogOptions {
  onConfirm?: () => void;
  onCancel?: () => void;
}

// Hook Controller
export const useAuthCheckModal = () => {
  const { user, loading } = useAuth();
  const { setIsOpen } = useAuthModalStore();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, setOptions] = useState<AlertDialogOptions>({});

  // 로그인 모달 열기
  const open = useCallback(
    (newOptions?: AlertDialogOptions) => {
      setOptions(newOptions ?? {});
      setIsOpen(true);
    },
    [setIsOpen]
  );

  // 로그인 안된 경우만 모달 열기
  const openModalIfNotLoggedIn = useCallback(() => {
    if (!loading && !user) {
      open();
      return { isNotLoggedIn: true };
    }
    return { isNotLoggedIn: false };
  }, [user, open, loading]);

  // 이벤트 핸들러 hof 입니다. 로그인 해야하는 이벤트 핸들러를 감싸서 로그인 확인 모달 열기
  const authGuard = <T extends (...args: any[]) => any>(fn: T): T => {
    return ((...args: Parameters<T>) => {
      if (!user) {
        open();

        return;
      }
      return fn(...args);
    }) as T;
  };

  return {
    user,
    open,
    openModalIfNotLoggedIn,
    authGuard,
  };
};
