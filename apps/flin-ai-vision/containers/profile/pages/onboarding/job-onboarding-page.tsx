"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { JobSelectionWidget } from "@/containers/profile/widgets/onboarding/job-selection-widget";
import { OnboardingStepIndicator } from "@/containers/profile/components/onboarding-step-indicator";
import { updateJobSingle } from "@/actions/flin-ai-supabase/profile.action";
import { validateJobSelection } from "@/containers/profile/modal/utils/job.utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { getProfile } from "@/actions/flin-ai-supabase/profile.action";

interface JobOnboardingPageProps {
  onComplete?: () => void;
  onNext?: () => void;
}

/**
 * 직무 선택 온보딩 페이지
 * 온보딩 프로세스의 첫 번째 단계
 */
export function JobOnboardingPage({
  onComplete,
  onNext,
}: JobOnboardingPageProps) {
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  // 프로필 데이터 조회하여 기존 직무 가져오기
  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // 기존에 선택된 직무를 초기값으로 설정
  useEffect(() => {
    if (profileData?.success && profileData.data?.profile?.job) {
      const job = profileData.data.profile.job;
      // job은 배열이므로 첫 번째 요소를 사용
      if (Array.isArray(job) && job.length > 0) {
        setSelectedJob(job[0]);
      }
    }
  }, [profileData]);

  const handleSelectJob = useCallback((job: string) => {
    const validation = validateJobSelection(job);
    if (validation.isValid) {
      setSelectedJob(job);
      setError(null);
    } else {
      setError(validation.error || "유효하지 않은 직무입니다");
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!selectedJob) {
      setError("직무를 선택해주세요");
      return;
    }

    const validation = validateJobSelection(selectedJob);
    if (!validation.isValid) {
      setError(validation.error || "유효하지 않은 직무입니다");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await updateJobSingle(selectedJob);

      if (result.success) {
        // 프로필 정보 갱신
        await queryClient.invalidateQueries({ queryKey: ["profile"] });

        // 다음 단계로 이동
        if (onNext) {
          onNext();
        } else {
          // 기본 동작: 관심사 선택 페이지로 이동
          router.push("/profile/onboarding?step=interests");
        }
      } else {
        setError(result.message);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "직무 업데이트 중 오류가 발생했습니다";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedJob, queryClient, router, onNext]);

  const isValid =
    selectedJob !== null && validateJobSelection(selectedJob).isValid;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[720px] mx-auto px-4">
        {/* 단계 표시 */}
        <div className="flex justify-center mb-8">
          <OnboardingStepIndicator currentStep="job" />
        </div>

        <div className="flex flex-col">
          {/* 제목 */}
          <div className="flex flex-col items-center gap-[40px]">
            <h2 className="text-[26px] leading-[36px] font-bold text-[#191919] text-center">
              현재 직무를 선택해주세요
            </h2>
          </div>

          {/* 설명 */}
          <p className="text-[13px] leading-[20px] text-[#333333] mt-[10px] text-center ">
            직무 맞춤 콘텐츠를 추천해드릴게요!
          </p>

          {/* 직무 선택 영역 */}
          <div className="mt-[40px]">
            <JobSelectionWidget
              selectedJob={selectedJob}
              onSelectJob={handleSelectJob}
              isSubmitting={isSubmitting}
            />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="mt-4 text-sm text-red-500 bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}

          {/* 저장 버튼 */}
          <div className="mt-[30px] md:mt-[80px] flex justify-center">
            <Button
              onClick={handleSubmit}
              disabled={!isValid || isSubmitting}
              className={cn(
                "w-full max-w-[400px] h-[72px] text-[18px] font-semibold rounded-[6px]",
                "transition-all duration-200",
                isValid && !isSubmitting
                  ? "bg-flin-purple-4 hover:bg-flin-purple-4 text-white"
                  : "bg-[#A2A2A2] text-white cursor-not-allowed"
              )}
            >
              {isSubmitting ? "저장 중..." : "다음"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
