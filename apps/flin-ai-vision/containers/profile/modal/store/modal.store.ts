import { create } from "zustand";
import type { ModalType, ModalState, ModalActions } from "../types/modal.types";

/**
 * 모달 전역 상태 타입
 */
interface ModalStoreState extends ModalState {
  // 모달별 추가 상태
  jobSelection: string | null;
  interestsSelection: string[];

  // 모달별 에러 상태
  jobError: string | null;
  interestsError: string | null;
}

/**
 * 모달 액션 타입
 */
interface ModalStoreActions extends ModalActions {
  // 직무 선택 관리
  setJobSelection: (job: string | null) => void;
  clearJobSelection: () => void;

  // 관심사 선택 관리
  setInterestsSelection: (interests: string[]) => void;
  toggleInterest: (interest: string) => void;
  clearInterestsSelection: () => void;

  // 에러 관리
  setJobError: (error: string | null) => void;
  setInterestsError: (error: string | null) => void;
  clearErrors: () => void;

  // 모달별 리셋
  resetJobModal: () => void;
  resetInterestsModal: () => void;
  resetAll: () => void;
}

/**
 * 초기 상태
 */
const initialState: ModalStoreState = {
  isOpen: false,
  type: null,
  jobSelection: null,
  interestsSelection: [],
  jobError: null,
  interestsError: null,
};

/**
 * 모달 스토어 생성 (덕 패턴 적용)
 */
export const useModalStore = create<ModalStoreState & ModalStoreActions>(
  (set, get) => ({
    ...initialState,

    // 모달 열기/닫기
    openModal: (type) => {
      set({
        isOpen: true,
        type,
        jobError: null,
        interestsError: null,
      });
    },

    closeModal: () => {
      set({
        isOpen: false,
        type: null,
        jobError: null,
        interestsError: null,
      });
    },

    toggleModal: (type) => {
      const { isOpen, type: currentType } = get();

      if (isOpen && currentType === type) {
        get().closeModal();
      } else {
        get().openModal(type);
      }
    },

    // 직무 선택 관리
    setJobSelection: (job) => {
      set({
        jobSelection: job,
        jobError: null,
      });
    },

    clearJobSelection: () => {
      set({
        jobSelection: null,
        jobError: null,
      });
    },

    // 관심사 선택 관리
    setInterestsSelection: (interests) => {
      set({
        interestsSelection: interests,
        interestsError: null,
      });
    },

    toggleInterest: (interest) => {
      const { interestsSelection } = get();
      const isSelected = interestsSelection.includes(interest);

      if (isSelected) {
        // 선택 해제
        set({
          interestsSelection: interestsSelection.filter(
            (item) => item !== interest
          ),
          interestsError: null,
        });
      } else {
        // 선택 추가 (최대 6개 제한)
        if (interestsSelection.length < 6) {
          set({
            interestsSelection: [...interestsSelection, interest],
            interestsError: null,
          });
        }
      }
    },

    clearInterestsSelection: () => {
      set({
        interestsSelection: [],
        interestsError: null,
      });
    },

    // 에러 관리
    setJobError: (error) => {
      set({ jobError: error });
    },

    setInterestsError: (error) => {
      set({ interestsError: error });
    },

    clearErrors: () => {
      set({
        jobError: null,
        interestsError: null,
      });
    },

    // 모달별 리셋
    resetJobModal: () => {
      set({
        jobSelection: null,
        jobError: null,
      });
    },

    resetInterestsModal: () => {
      set({
        interestsSelection: [],
        interestsError: null,
      });
    },

    resetAll: () => {
      set(initialState);
    },
  })
);

/**
 * 관심사 선택 검증 훅
 */
export const useInterestsValidation = () => {
  const interestsSelection = useModalStore((state) => state.interestsSelection);
  const selection = interestsSelection;
  const count = interestsSelection.length;

  const isValid = count >= 3 && count <= 6;
  const error =
    count < 3
      ? "최소 3개를 선택해주세요"
      : count > 6
        ? "최대 6개까지 선택할 수 있습니다"
        : null;

  return {
    isValid,
    error,
    count,
    selection,
  };
};
