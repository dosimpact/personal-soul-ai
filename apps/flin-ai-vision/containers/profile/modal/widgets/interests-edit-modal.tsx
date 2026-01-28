import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FlinDialog } from "@/components/patterns/flin-dialog";
import { useInterestsEdit } from "../hooks/use-interests-edit";
import { useModalStore } from "../store/modal.store";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { ModalPadding } from "../elements/modal-padding";
import { InterestsSelectionWidget } from "@/containers/profile/widgets/onboarding/interests-selection-widget";

interface InterestsEditModalProps {
  initialInterests?: string[] | null;
}

/**
 * 관심사 변경 모달 위젯
 * 홀수 행: 4개, 짝수 행: 3개 배치, 3-6개 선택
 */
export function InterestsEditModal({
  initialInterests,
}: InterestsEditModalProps) {
  const isOpen = useModalStore((state) => state.isOpen);
  const type = useModalStore((state) => state.type);
  const setInterestsSelection = useModalStore(
    (state) => state.setInterestsSelection
  );

  const {
    selectedInterests,
    isSubmitting,
    isValid,
    toggleInterest,
    clearSelection,
    submitInterests,
  } = useInterestsEdit();

  const isInterestsModalOpen = isOpen && type === "interests";
  const queryClient = useQueryClient();

  // 모달이 열릴 때 현재 프로필의 관심사를 초기값으로 설정
  useEffect(() => {
    if (
      isInterestsModalOpen &&
      Array.isArray(initialInterests) &&
      initialInterests.length > 0
    ) {
      setInterestsSelection(initialInterests);
    }
  }, [isInterestsModalOpen, initialInterests, setInterestsSelection]);

  const handleSubmit = async () => {
    const result = await submitInterests();
    if (result?.success) {
      // 프로필 정보 갱신
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      // 성공 메시지 처리 (toast 등)
      console.log("관심사가 성공적으로 업데이트되었습니다:", result.message);
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      clearSelection();
      useModalStore.getState().closeModal();
    }
  };

  if (!isInterestsModalOpen) {
    return null;
  }

  return (
    <FlinDialog
      isOpen={isInterestsModalOpen}
      onOpenChange={handleClose}
      title={
        <div className="flex flex-col items-center gap-[40px] mt-[32px]">
          <h2 className="text-[26px] leading-[36px] font-bold text-[#191919] text-center">
            내 관심사 수정하기
          </h2>
        </div>
      }
    >
      <div className="flex flex-col">
        {/* 설명 */}
        <p className="text-[13px] leading-[20px] text-[#999999] text-center mt-0">
          3~6개 선택해주세요. 딱 맞는 콘텐츠를 보여드릴게요!
        </p>

        {/* 스크롤 가능한 콘텐츠 영역 */}
        <div className="mt-[40px] max-h-[50vh]">
          <ModalPadding className="-mx-[70px]">
            <InterestsSelectionWidget
              selectedInterests={selectedInterests}
              onToggleInterest={toggleInterest}
              isSubmitting={isSubmitting}
              showGroupedLayout={true}
            />
          </ModalPadding>
        </div>

        {/* 에러 메시지 */}
        {/* {error && (
          <span className="text-[13px] leading-[20px] text-red-500">
            *{error}
          </span>
        )} */}

        {/* 저장 버튼 */}
        <ModalPadding className="-mx-[70px]">
          <div className="mt-[30px] px-[64px] -mx-[70px]">
            <Button
              onClick={handleSubmit}
              disabled={!isValid || isSubmitting}
              className={cn(
                "w-full h-[56px] text-[18px] font-semibold rounded-[6px]",
                "transition-all duration-200",
                isValid && !isSubmitting
                  ? "bg-flin-purple-4 hover:bg-flin-purple-4 text-white"
                  : "bg-[#e4e4e4] text-[#a2a2a2] cursor-not-allowed"
              )}
            >
              {isSubmitting ? "저장 중..." : "저장하기"}
            </Button>
          </div>
        </ModalPadding>
      </div>
    </FlinDialog>
  );
}
