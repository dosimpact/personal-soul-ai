import { useCallback, useState } from "react";
import { useModalStore } from "../store/modal.store";
import { updateInterests } from "@/actions/flin-ai-supabase/profile.action";
import {
  validateInterestSelection,
  toggleInterest,
} from "../utils/interests.utils";
import { INTEREST_SELECTION_LIMITS } from "../types/interests.types";

/**
 * 관심사 수정 로직 훅 (덕 패턴)
 */
export function useInterestsEdit() {
  const selection = useModalStore((state) => state.interestsSelection);
  const error = useModalStore((state) => state.interestsError);
  const setInterestsSelection = useModalStore(
    (state) => state.setInterestsSelection
  );
  const setInterestsError = useModalStore((state) => state.setInterestsError);
  const closeModal = useModalStore((state) => state.closeModal);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleInterestSelection = useCallback(
    (interest: string) => {
      const newSelection = toggleInterest(selection, interest);
      setInterestsSelection(newSelection);

      // 실시간 검증
      const validation = validateInterestSelection(newSelection);
      if (!validation.isValid) {
        setInterestsError(validation.error || null);
      } else {
        setInterestsError(null);
      }
    },
    [selection, setInterestsSelection, setInterestsError]
  );

  const clearSelection = useCallback(() => {
    setInterestsSelection([]);
    setInterestsError(null);
  }, [setInterestsSelection, setInterestsError]);

  const submitInterests = useCallback(async () => {
    const validation = validateInterestSelection(selection);
    if (!validation.isValid) {
      setInterestsError(validation.error || "관심사 선택이 유효하지 않습니다");
      return;
    }

    setIsSubmitting(true);
    setInterestsError(null);

    try {
      const result = await updateInterests(selection);

      if (result.success) {
        // 성공 시 모달 닫기
        closeModal();
        // TODO: 프로필 스토어 업데이트
        return { success: true, message: result.message };
      }
      setInterestsError(result.message);
      return { success: false, message: result.message };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "관심사 업데이트 중 오류가 발생했습니다";
      setInterestsError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsSubmitting(false);
    }
  }, [selection, setInterestsError, closeModal]);

  const isValid = useCallback(() => {
    return validateInterestSelection(selection).isValid;
  }, [selection]);

  const canSelectMore = useCallback(() => {
    return selection.length < INTEREST_SELECTION_LIMITS.MAX;
  }, [selection.length]);

  const getSelectionStatus = useCallback(() => {
    const count = selection.length;
    if (count < INTEREST_SELECTION_LIMITS.MIN) {
      return {
        text: `${count}/${INTEREST_SELECTION_LIMITS.MIN}개 (최소 ${INTEREST_SELECTION_LIMITS.MIN}개 필요)`,
        color: "text-red-500",
      };
    }

    if (count > INTEREST_SELECTION_LIMITS.MAX) {
      return {
        text: `${count}/${INTEREST_SELECTION_LIMITS.MAX}개 (최대 ${INTEREST_SELECTION_LIMITS.MAX}개까지)`,
        color: "text-red-500",
      };
    }

    return {
      text: `${count}/${INTEREST_SELECTION_LIMITS.MAX}개 선택됨`,
      color: "text-green-600",
    };
  }, [selection.length]);

  return {
    // 상태
    selectedInterests: selection,
    error,
    isSubmitting,
    isValid: isValid(),
    canSelectMore: canSelectMore(),
    selectionStatus: getSelectionStatus(),

    // 액션
    toggleInterest: toggleInterestSelection,
    clearSelection,
    submitInterests,

    // 유틸리티
    validation: validateInterestSelection(selection),
    selectionCount: selection.length,
  };
}
