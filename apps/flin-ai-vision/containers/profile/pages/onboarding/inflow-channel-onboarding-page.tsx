"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ConfettiButton } from "@/components/ui/confetti";
import { InflowChannelSelectionWidget } from "@/containers/profile/widgets/onboarding/inflow-channel-selection-widget";
import { OnboardingStepIndicator } from "@/containers/profile/components/onboarding-step-indicator";
import { updateInflowChannel } from "@/actions/flin-ai-supabase/profile.action";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { getProfile } from "@/actions/flin-ai-supabase/profile.action";

interface InflowChannelOnboardingPageProps {
  onNext?: () => void;
  onBack?: () => void;
}

/**
 * 유입경로 선택 온보딩 페이지
 * 온보딩 프로세스의 세 번째 단계
 */
export function InflowChannelOnboardingPage({
  onNext,
  onBack,
}: InflowChannelOnboardingPageProps) {
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  // 프로필 데이터 조회하여 기존 유입경로 가져오기
  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // 기존에 선택된 유입경로를 초기값으로 설정
  useEffect(() => {
    if (profileData?.success && profileData.data?.profile?.inflow_channels) {
      const channels = profileData.data.profile.inflow_channels;
      // inflow_channels는 배열이므로 첫 번째 요소를 사용
      if (Array.isArray(channels) && channels.length > 0) {
        setSelectedChannel(channels[0]);
      }
    }
  }, [profileData]);

  const handleSelectChannel = useCallback((channel: string) => {
    setSelectedChannel(channel);
    setError(null);
  }, []);

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else {
      // 기본 동작: 직무 선택 페이지로 이동
      router.push("/profile/onboarding?step=job");
    }
  }, [onBack, router]);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) {
      return;
    }

    if (!selectedChannel) {
      setError("유입경로를 선택해주세요");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await updateInflowChannel(selectedChannel);

      if (result.success) {
        // 프로필 정보 갱신
        await queryClient.invalidateQueries({ queryKey: ["profile"] });

        // 다음 단계로 이동
        if (onNext) {
          onNext();
        } else {
          // 기본 동작: 홈으로 리다이렉트
          router.push("/");
        }
      } else {
        setError(result.message);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "유입경로 업데이트 중 오류가 발생했습니다";
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedChannel, queryClient, router, onNext, isSubmitting]);

  const isValid = selectedChannel !== null;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[720px] mx-auto px-4 w-full">
        {/* 단계 표시 */}
        <div className="flex justify-center mb-8">
          <OnboardingStepIndicator currentStep="inflow" />
        </div>

        <section className="flex flex-col w-full">
          {/* 제목 */}
          <div className="flex flex-col items-center gap-[40px]">
            <h2 className="text-[26px] leading-[36px] font-bold text-[#191919] text-center">
              Flin AI에 대해 어떻게 알게 되셨나요?
            </h2>
          </div>

          {/* 유입경로 선택 영역 */}
          <div className="mt-[40px]">
            <InflowChannelSelectionWidget
              selectedChannel={selectedChannel}
              onSelectChannel={handleSelectChannel}
              isSubmitting={isSubmitting}
            />
          </div>

          {/* 버튼 영역 */}
          <div className="md:mt-[80px] mt-[30px]  flex gap-4 w-full justify-center items-center">
            <div className="w-full max-w-[400px] flex flex-row gap-4">
              {/* 뒤로가기 버튼 */}
              <ConfettiButton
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
              </ConfettiButton>

              {/* 다음 버튼 */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!isValid}
                className={cn("flex-1 h-[72px] text-[16px]")}
              >
                <ConfettiButton
                  className={cn(
                    "rounded-[6px] text-[16px] font-medium bg-flin-purple-4 hover:bg-flin-purple-4 text-white w-full h-full"
                  )}
                >
                  {isSubmitting ? "저장 중..." : "선택 완료"}
                </ConfettiButton>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
