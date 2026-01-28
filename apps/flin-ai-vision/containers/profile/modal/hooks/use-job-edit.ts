import { useCallback, useState } from "react";
import { useModalStore } from "../store/modal.store";
import { updateJobSingle } from "@/actions/flin-ai-supabase/profile.action";
import { validateJobSelection } from "../utils/job.utils";

/**
 * 직무 수정 로직 훅 (덕 패턴)
 */
export function useJobEdit() {
  const setJobSelection = useModalStore((state) => state.setJobSelection);
  const setJobError = useModalStore((state) => state.setJobError);
  const selection = useModalStore((state) => state.jobSelection);
  const error = useModalStore((state) => state.jobError);
  const closeModal = useModalStore((state) => state.closeModal);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectJob = useCallback(
    (job: string) => {
      const validation = validateJobSelection(job);
      if (validation.isValid) {
        setJobSelection(job);
        setJobError(null);
      } else {
        setJobError(validation.error || "유효하지 않은 직무입니다");
      }
    },
    [setJobSelection, setJobError]
  );

  const clearSelection = useCallback(() => {
    setJobSelection(null);
    setJobError(null);
  }, [setJobSelection, setJobError]);

  const submitJob = useCallback(async () => {
    if (!selection) {
      setJobError("직무를 선택해주세요");
      return;
    }

    const validation = validateJobSelection(selection);
    if (!validation.isValid) {
      setJobError(validation.error || "유효하지 않은 직무입니다");
      return;
    }

    setIsSubmitting(true);
    setJobError(null);

    try {
      const result = await updateJobSingle(selection);

      if (result.success) {
        // 성공 시 모달 닫기
        closeModal();
        // TODO: 프로필 스토어 업데이트
        return { success: true, message: result.message };
      }
      setJobError(result.message);
      return { success: false, message: result.message };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "직무 업데이트 중 오류가 발생했습니다";
      setJobError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setIsSubmitting(false);
    }
  }, [selection, setJobError, closeModal]);

  const isValid = useCallback(() => {
    return selection !== null && validateJobSelection(selection).isValid;
  }, [selection]);

  return {
    // 상태
    selectedJob: selection,
    error,
    isSubmitting,
    isValid: isValid(),

    // 액션
    selectJob,
    clearSelection,
    submitJob,

    // 유틸리티
    validation: selection
      ? validateJobSelection(selection)
      : { isValid: false, error: "직무를 선택해주세요" },
  };
}
