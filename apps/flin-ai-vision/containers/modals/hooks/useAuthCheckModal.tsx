"use client";

import * as React from "react";
import { useEffect } from "react";
import { useAuthModalStore } from "../store/auth-modal-store";
import useHydrate from "@/components/hooks/use-hydrate";
import { AuthModalDialog } from "@/containers/auth/components/modal/auth-modal-dialog";
import { useAuth } from "@/containers/auth/hooks/useAuth";
import { useAuthCheckModal } from "@/containers/auth/hooks/useAuthCheckModal";
import { debounce } from "@/components/utils/debonuce";

// View
export function AuthCheckModal() {
  const { isOpen, setIsOpen } = useAuthModalStore();

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  return <AuthModalDialog isOpen={isOpen} onOpenChange={handleOpenChange} />;
}

// 로그인 안된 경우 모달 자동 열기 효과
// export const useAuthModalAutoOpenEffect = () => {
//   const { openModalIfNotLoggedIn } = useAuthCheckModal();
//   const isHydrate = useHydrate();

//   const debouncedOpenModalIfNotLoggedIn = React.useMemo(
//     () =>
//       debounce(() => {
//         openModalIfNotLoggedIn();
//       }, 1000),
//     [openModalIfNotLoggedIn]
//   );

//   useEffect(() => {
//     if (isHydrate) {
//       debouncedOpenModalIfNotLoggedIn();
//     }
//   }, [isHydrate, debouncedOpenModalIfNotLoggedIn]);
// };

export const useAuthModalAutoOpenEffect = () => {
  const { loading, user } = useAuth();
  const { openModalIfNotLoggedIn } = useAuthCheckModal();
  const isHydrate = useHydrate();

  // useRef로 debounced 함수를 저장하여 안정적인 참조 유지
  const debouncedFnRef = React.useRef<ReturnType<typeof debounce> | null>(null);

  useEffect(() => {
    // debounced 함수 생성 (한 번만)
    if (!debouncedFnRef.current) {
      debouncedFnRef.current = debounce(() => {
        openModalIfNotLoggedIn();
      }, 1000);
    }

    return () => {
      // cleanup: 컴포넌트 unmount 시 타이머 취소
      debouncedFnRef.current?.cancel();
    };
  }, [openModalIfNotLoggedIn]);

  useEffect(() => {
    // 하이드레이션이 완료되고, 로딩이 완료되었으며, 사용자가 없을 때만 모달 열기
    // 로그아웃 중(loading이 true인 경우)에는 모달이 열리지 않도록 함
    if (isHydrate && !loading && !user) {
      debouncedFnRef.current?.();
    } else {
      // 사용자가 있거나 로딩 중이면 취소
      debouncedFnRef.current?.cancel();
    }
  }, [isHydrate, loading, user]);
};
