"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useProfileOnboardingProcess } from "@/containers/profile/hooks/use-profile-onboarding-process";
import { JobOnboardingPage } from "@/containers/profile/pages/onboarding/job-onboarding-page";
import { InflowChannelOnboardingPage } from "@/containers/profile/pages/onboarding/inflow-channel-onboarding-page";
import { InterestsOnboardingPage } from "@/containers/profile/pages/onboarding/interests-onboarding-page";
import { useSession } from "@/containers/auth/providers/session-context";
import Loader from "@/components/ui/loader";
import Spacing from "@/components/ui/spacing";

/**
 * 온보딩 페이지 라우트
 * 단계별 온보딩 프로세스를 관리
 */
export default function OnboardingPageRoute() {
  const { user, loading: sessionLoading } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const stepParam = searchParams.get("step");

  // 온보딩 프로세스 관리 (useQuery 및 리다이렉트 포함)
  const {
    onboardingStatus,
    isLoading: profileLoading,
    error: profileError,
  } = useProfileOnboardingProcess({
    redirectToHome: true,
    redirectPath: "/",
  });

  // URL 파라미터로 단계 결정
  // stepParam이 있으면 해당 단계로, 없으면 온보딩 상태 기반
  const currentStep =
    stepParam === "interests"
      ? "interests"
      : stepParam === "inflow"
        ? "inflow"
        : stepParam === "job"
          ? "job"
          : onboardingStatus.currentStep;

  // 로딩 중
  if (sessionLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader />
        </div>
      </div>
    );
  }

  // 로그인하지 않은 경우
  if (!user) {
    return null;
  }

  // 프로필 에러
  if (profileError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            프로필을 불러올 수 없습니다
          </h2>
          <p className="text-gray-600">
            {profileError instanceof Error
              ? profileError.message
              : "알 수 없는 오류가 발생했습니다"}
          </p>
        </div>
      </div>
    );
  }

  // 온보딩이 필요하지 않은 경우 (리다이렉트 대기 중)
  if (!onboardingStatus.needsOnboarding) {
    return null;
  }

  return (
    <>
      <Spacing height={90} mobileHeight={20} />
      {currentStep === "job" && (
        <JobOnboardingPage
          onNext={() => {
            router.push("/profile/onboarding?step=interests");
          }}
        />
      )}
      {currentStep === "interests" && (
        <InterestsOnboardingPage
          onComplete={() => {
            router.push("/profile/onboarding?step=inflow");
          }}
          onBack={() => {
            router.push("/profile/onboarding?step=job");
          }}
        />
      )}
      {currentStep === "inflow" && (
        <InflowChannelOnboardingPage
          onNext={() => {
            router.push("/");
          }}
          onBack={() => {
            router.push("/profile/onboarding?step=interests");
          }}
        />
      )}
      <Spacing height={90} mobileHeight={20} />
    </>
  );
}
