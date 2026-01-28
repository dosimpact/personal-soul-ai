"use client";

import React, { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { InterestsSelectionWidget } from "@/containers/profile/widgets/onboarding/interests-selection-widget";
import { OnboardingStepIndicator } from "@/containers/profile/components/onboarding-step-indicator";
import { updateInterests } from "@/actions/flin-ai-supabase/profile.action";
import {
  validateInterestSelection,
  toggleInterest,
} from "@/containers/profile/modal/utils/interests.utils";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Spacing from "@/components/ui/spacing";

interface InterestsOnboardingPageProps {
  onComplete?: () => void;
  onBack?: () => void;
}

/**
 * 관심사 선택 온보딩 페이지
 * 온보딩 프로세스의 두 번째 단계
 */
export function InterestsOnboardingPage({
  onComplete,
  onBack,
}: InterestsOnboardingPageProps) {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else {
      // 기본 동작: 직무 선택 페이지로 이동 (명시적으로 step=job 지정)
      router.push("/profile/onboarding?step=job");
    }
  }, [onBack, router]);

  const handleToggleInterest = useCallback(
    (interest: string) => {
      const newSelection = toggleInterest(selectedInterests, interest);
      setSelectedInterests(newSelection);
    },
    [selectedInterests]
  );

  const handleSubmit = useCallback(async () => {
    const validation = validateInterestSelection(selectedInterests);
    if (!validation.isValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await updateInterests(selectedInterests);

      if (result.success) {
        // 프로필 정보 갱신
        await queryClient.invalidateQueries({ queryKey: ["profile"] });

        // 완료 처리
        if (onComplete) {
          onComplete();
        } else {
          // 기본 동작: 홈으로 리다이렉트
          router.push("/");
        }
      }
    } catch (err) {
      console.error("관심사 업데이트 중 오류:", err);
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedInterests, queryClient, router, onComplete]);

  const validation = validateInterestSelection(selectedInterests);
  const isValid = validation.isValid;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[720px] mx-auto px-4 w-full">
        {/* 단계 표시 */}
        <div className="flex justify-center mb-8">
          <OnboardingStepIndicator currentStep="interests" />
        </div>

        <section className="flex flex-col w-full">
          {/* 제목 */}
          <div className="flex flex-col items-center gap-[40px]">
            <h2 className="text-[26px] leading-[36px] font-bold text-[#191919] text-center">
              요즘 가장 관심있는 것은 무엇인가요?
            </h2>
          </div>

          {/* 설명 */}
          <p className="text-[13px] leading-[20px] text-[#333333] text-center mt-[10px]">
            3~6개 선택해주세요. 딱 맞는 컨텐츠를 보여드릴게요!
          </p>

          {/* 관심사 선택 영역 */}
          <div className="mt-[40px]">
            <InterestsSelectionWidget
              selectedInterests={selectedInterests}
              onToggleInterest={handleToggleInterest}
              isSubmitting={isSubmitting}
              showGroupedLayout={true}
            />
          </div>

          {/* 버튼 영역 */}
          <div className="md:mt-[80px] mt-[30px] flex gap-4 w-full justify-center items-center">
            <div className="w-full max-w-[400px] flex flex-row gap-4">
              {/* 뒤로가기 버튼 */}
              <Button
                onClick={handleBack}
                disabled={isSubmitting}
                className={cn(
                  "w-[100px] h-[72px] text-[16px] font-medium rounded-[6px]",
                  "bg-white text-[#191919] border border-[#c6c6c6]",
                  "hover:bg-gray-50 transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed shadow-none"
                )}
              >
                ← 뒤로
              </Button>

              {/* 선택 완료 버튼 */}
              <Button
                onClick={handleSubmit}
                disabled={!isValid || isSubmitting}
                className={cn(
                  "flex-1 h-[72px] text-[16px] font-medium rounded-[6px]",
                  "transition-all duration-200",
                  isValid && !isSubmitting
                    ? "bg-flin-purple-4 hover:bg-flin-purple-4 text-white"
                    : "bg-[#e4e4e4] text-[#a2a2a2] cursor-not-allowed"
                )}
              >
                {isSubmitting ? "저장 중..." : "선택 완료"}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
