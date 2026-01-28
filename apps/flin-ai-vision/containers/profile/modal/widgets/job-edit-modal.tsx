import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FlinDialog } from "@/components/patterns/flin-dialog";
import { useJobEdit } from "../hooks/use-job-edit";
import { useModalStore } from "../store/modal.store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ModalPadding } from "../elements/modal-padding";
import { JobSelectionWidget } from "@/containers/profile/widgets/onboarding/job-selection-widget";
import { getProfile } from "@/actions/flin-ai-supabase/profile.action";

/**
 * 직무 변경 모달 위젯
 * 카테고리별 그리드, 단일 선택
 */
export function JobEditModal() {
  const isOpen = useModalStore((state) => state.isOpen);
  const type = useModalStore((state) => state.type);
  const {
    selectedJob,
    error,
    isSubmitting,
    isValid,
    selectJob,
    clearSelection,
    submitJob,
  } = useJobEdit();

  const isJobModalOpen = isOpen && type === "job";
  const queryClient = useQueryClient();

  // 프로필 데이터 조회하여 기존 직무 가져오기
  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: isJobModalOpen, // 모달이 열렸을 때만 조회
  });

  // 기존에 선택된 직무를 초기값으로 설정
  useEffect(() => {
    if (
      isJobModalOpen &&
      profileData?.success &&
      profileData.data?.profile?.job
    ) {
      const job = profileData.data.profile.job;
      // job은 배열이므로 첫 번째 요소를 사용
      if (Array.isArray(job) && job.length > 0 && !selectedJob) {
        selectJob(job[0]);
      }
    }
  }, [isJobModalOpen, profileData, selectedJob, selectJob]);

  const handleSubmit = async () => {
    const result = await submitJob();
    if (result?.success) {
      // 프로필 정보 갱신
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      // 성공 메시지 처리 (toast 등)
      console.log("직무가 성공적으로 업데이트되었습니다:", result.message);
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      clearSelection();
      useModalStore.getState().closeModal();
    }
  };

  if (!isJobModalOpen) {
    return null;
  }

  return (
    <FlinDialog
      isOpen={isJobModalOpen}
      onOpenChange={handleClose}
      title={
        <div className="flex flex-col items-center gap-[40px] mt-[32px]">
          <h2 className="text-[26px] leading-[36px] font-bold text-[#191919] text-center">
            내 직무 수정하기
          </h2>
        </div>
      }
      classNameDialogContent="px-0"
    >
      <div className="flex flex-col ">
        {/* 설명 */}
        <p className="text-[13px] leading-[20px] text-[#999999] text-center mt-0">
          직무 맞춤 콘텐츠를 추천해드릴게요!
        </p>

        {/* 스크롤 가능한 콘텐츠 영역 */}
        <div className="mt-[40px]">
          <ModalPadding>
            <JobSelectionWidget
              selectedJob={selectedJob}
              onSelectJob={selectJob}
              isSubmitting={isSubmitting}
              showScrollArea={true}
            />
          </ModalPadding>
        </div>

        <ModalPadding>
          {/* 에러 메시지 */}
          {error && (
            <div className="mt-4 text-sm text-red-500 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          {/* 저장 버튼 */}
          <div className="mt-[30px] px-[64px] -mx-[70px]">
            <Button
              onClick={handleSubmit}
              disabled={!isValid || isSubmitting}
              className="w-full h-[56px] bg-flin-purple-4 hover:bg-flin-purple-4 text-white text-[18px] 
              font-semibold rounded-[6px] 
              disabled:bg-[#A2A2A2] disabled:cursor-not-allowed"
            >
              {isSubmitting ? "저장 중..." : "저장하기"}
            </Button>
          </div>
        </ModalPadding>
      </div>
    </FlinDialog>
  );
}
