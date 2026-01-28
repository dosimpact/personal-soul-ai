import { useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter, usePathname } from "next/navigation";
import type { GetProfileResponse } from "@/actions/flin-ai-supabase/profile.action";
import { getProfile } from "@/actions/flin-ai-supabase/profile.action";
import { useSession } from "@/containers/auth/providers/session-context";

/**
 * 온보딩 단계 타입
 */
export type OnboardingStep = "job" | "inflow" | "interests" | "complete";

/**
 * 온보딩 상태 정보
 */
export interface OnboardingStatus {
  needsOnboarding: boolean;
  currentStep: OnboardingStep;
  nextStep: OnboardingStep | null;
  hasJob: boolean;
  hasInflowChannel: boolean;
  hasInterests: boolean;
}

/**
 * useProfileOnboardingProcess 훅 반환 타입
 */
export interface UseProfileOnboardingProcessReturn {
  onboardingStatus: OnboardingStatus;
  isLoading: boolean;
  error: Error | null;
  profileData: GetProfileResponse | undefined;
}

/**
 * 프로필 데이터가 비어있는지 확인
 * job과 interests는 JSONB 배열 형태로 저장되며,
 * 빈 배열([]) 또는 null이면 온보딩 필요
 */
function isEmptyProfileData(data: string[] | null | undefined): boolean {
  if (!data) return true;
  if (!Array.isArray(data)) return true;
  return data.length === 0;
}

/**
 * 온보딩 상태 체크 훅
 * 프로필 데이터를 조회하고, 온보딩 필요 여부와 현재 단계를 결정
 * 온보딩이 필요하지 않은 경우 자동으로 홈으로 리다이렉트
 * 온보딩이 필요한 경우 자동으로 온보딩 페이지로 리다이렉트 (옵션)
 */
export function useProfileOnboardingProcess(options?: {
  redirectToHome?: boolean;
  redirectToOnboarding?: boolean;
  redirectPath?: string;
  onboardingRedirectPath?: string;
}): UseProfileOnboardingProcessReturn {
  const { user, loading: sessionLoading } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const {
    redirectToHome = true,
    redirectToOnboarding = false,
    redirectPath = "/",
    onboardingRedirectPath = "/profile/onboarding",
  } = options || {};

  // 프로필 데이터 조회
  const {
    data: profileData,
    isLoading: profileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    enabled: !!user,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // 온보딩 상태 계산
  const onboardingStatus = useMemo<OnboardingStatus>(() => {
    // 프로필 데이터가 없거나 로딩 중인 경우
    if (!profileData?.success || !profileData.data?.profile) {
      return {
        needsOnboarding: false,
        currentStep: "complete",
        nextStep: null,
        hasJob: false,
        hasInflowChannel: false,
        hasInterests: false,
      };
    }

    const profile = profileData.data.profile;
    const job = profile.job;
    const inflowChannels = profile.inflow_channels;
    const interests = profile.interests;

    const hasJob = !isEmptyProfileData(job);
    const hasInflowChannel = !isEmptyProfileData(inflowChannels);
    const hasInterests = !isEmptyProfileData(interests);

    // 모두 있으면 온보딩 완료
    if (hasJob && hasInflowChannel && hasInterests) {
      return {
        needsOnboarding: false,
        currentStep: "complete",
        nextStep: null,
        hasJob: true,
        hasInflowChannel: true,
        hasInterests: true,
      };
    }

    // 직무가 없으면 직무 선택 먼저
    if (!hasJob) {
      return {
        needsOnboarding: true,
        currentStep: "job",
        nextStep: hasInterests
          ? hasInflowChannel
            ? "complete"
            : "inflow"
          : "interests",
        hasJob: false,
        hasInflowChannel: hasInflowChannel,
        hasInterests: hasInterests,
      };
    }

    // 직무는 있지만 관심사가 없으면 관심사 선택
    if (hasJob && !hasInterests) {
      return {
        needsOnboarding: true,
        currentStep: "interests",
        nextStep: hasInflowChannel ? "complete" : "inflow",
        hasJob: true,
        hasInflowChannel: hasInflowChannel,
        hasInterests: false,
      };
    }

    // 직무와 관심사는 있지만 유입경로가 없으면 유입경로 선택
    if (hasJob && hasInterests && !hasInflowChannel) {
      return {
        needsOnboarding: true,
        currentStep: "inflow",
        nextStep: "complete",
        hasJob: true,
        hasInflowChannel: false,
        hasInterests: true,
      };
    }

    // 기본값 (이론적으로 도달하지 않음)
    return {
      needsOnboarding: false,
      currentStep: "complete",
      nextStep: null,
      hasJob: hasJob,
      hasInflowChannel: hasInflowChannel,
      hasInterests: hasInterests,
    };
  }, [profileData]);

  // 온보딩이 필요하지 않은 경우 홈으로 리다이렉트
  useEffect(() => {
    if (
      redirectToHome &&
      !sessionLoading &&
      !profileLoading &&
      user &&
      !onboardingStatus.needsOnboarding
    ) {
      router.push(redirectPath);
    }
  }, [
    redirectToHome,
    sessionLoading,
    profileLoading,
    user,
    onboardingStatus.needsOnboarding,
    router,
    redirectPath,
  ]);

  // 온보딩이 필요한 경우 온보딩 페이지로 리다이렉트
  // 단, 이미 온보딩 페이지에 있는 경우는 리다이렉트하지 않음 (무한 루프 방지)
  useEffect(() => {
    if (
      redirectToOnboarding &&
      !sessionLoading &&
      !profileLoading &&
      user &&
      onboardingStatus.needsOnboarding &&
      pathname !== onboardingRedirectPath
    ) {
      router.push(onboardingRedirectPath);
    }
  }, [
    redirectToOnboarding,
    sessionLoading,
    profileLoading,
    user,
    onboardingStatus.needsOnboarding,
    router,
    onboardingRedirectPath,
    pathname,
  ]);

  return {
    onboardingStatus,
    isLoading: profileLoading,
    error: profileError,
    profileData,
  };
}
