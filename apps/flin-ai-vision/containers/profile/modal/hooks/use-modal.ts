import { useCallback } from "react";
import type { ModalType } from "../types/modal.types";
import { useModalStore } from "../store/modal.store";

/**
 * 모달 상태 관리 훅
 */
export function useModal(type: ModalType) {
  const openModal = useModalStore((state) => state.openModal);
  const closeModal = useModalStore((state) => state.closeModal);
  const toggleModal = useModalStore((state) => state.toggleModal);

  const open = useCallback(() => {
    if (type) {
      openModal(type);
    }
  }, [type, openModal]);

  const close = useCallback(() => {
    closeModal();
  }, [closeModal]);

  const toggle = useCallback(() => {
    if (type) {
      toggleModal(type);
    }
  }, [type, toggleModal]);

  return {
    open,
    close,
    toggle,
  };
}

export function useInterestsModal() {
  return useModal("interests");
}
