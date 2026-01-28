"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserInfoWidget } from "@/containers/profile/widgets/user-info-widget";
import { JobInfoWidget } from "@/containers/profile/widgets/job-info-widget";
import { InterestsWidget } from "@/containers/profile/widgets/interests-widget";
import { MarketingWidget } from "@/containers/profile/widgets/marketing-widget";
import { AccountWidget } from "@/containers/profile/widgets/account-widget";
import { JobEditModal } from "@/containers/profile/modal/widgets/job-edit-modal";
import { InterestsEditModal } from "@/containers/profile/modal/widgets/interests-edit-modal";
import Loader from "@/components/ui/loader";
import Spacing from "@/components/ui/spacing";
import { useSession } from "@/containers/auth/providers/session-context";
import {
  getProfile,
  updateMarketing,
} from "@/actions/flin-ai-supabase/profile.action";
import type { MarketingPreferences } from "@/containers/profile/types/marketing.types";
import { useMemo, useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * 프로필 페이지 클라이언트 컴포넌트
 * 클라이언트에서 서버 액션 호출하여 데이터 렌더링
 */
export function ProfilePage() {
  const { user, loading: sessionLoading } = useSession();
  const queryClient = useQueryClient();
  const router = useRouter();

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

  // profile 데이터에서 job, interests, marketing_terms 가져오기
  // getProfile에서 이미 parseJsonArray로 변환되어 있으므로 직접 사용
  const profile =
    profileData?.success && profileData.data?.profile
      ? profileData.data.profile
      : undefined;

  // marketing_terms를 MarketingPreferences 형식으로 변환
  // marketing_terms는 JSONB로 ["agree"] 배열이 있으면 동의, 없으면 미동의
  const marketing = useMemo<MarketingPreferences>(() => {
    const marketingTerms = profile?.marketing_terms as string[] | undefined;
    const isAgreed =
      Array.isArray(marketingTerms) && marketingTerms.includes("agree");
    return {
      email_marketing: isAgreed,
      sms_marketing: false, // 현재는 email_marketing만 사용
    };
  }, [profile?.marketing_terms]);

  const [isUpdatingMarketing, setIsUpdatingMarketing] = useState(false);

  // 마케팅 설정 변경 핸들러
  const handleMarketingChange = useCallback(
    async (updates: Partial<MarketingPreferences>) => {
      const newMarketing: MarketingPreferences = {
        ...marketing,
        ...updates,
      };

      setIsUpdatingMarketing(true);
      try {
        const result = await updateMarketing(newMarketing);

        if (result?.success) {
          // profile 쿼리 캐시 무효화하여 최신 데이터 가져오기
          await queryClient.invalidateQueries({ queryKey: ["profile"] });
        } else {
          console.error("마케팅 설정 업데이트 실패:", result?.message);
        }
      } catch (error) {
        console.error("마케팅 설정 업데이트 오류:", error);
      } finally {
        setIsUpdatingMarketing(false);
      }
    },
    [marketing, queryClient]
  );

  const loading = sessionLoading || profileLoading;
  const job = profile?.job ?? null;
  const interests = profile?.interests ?? null;

  // 로그인하지 않은 경우 홈으로 리다이렉트
  useEffect(() => {
    if (!sessionLoading && !user) {
      router.push("/");
    }
  }, [sessionLoading, user, router]);

  // 로딩 중
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            로그인이 필요합니다
          </h2>
        </div>
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-white">
      <Spacing height={64 + 14 * 4} mobileHeight={64} />
      <div className="max-w-[720px] mx-auto px-4 ">
        <div className="flex flex-col gap-4">
          <UserInfoWidget user={user} />
          <hr className="border-gray-200" />
          <JobInfoWidget job={job} />
          <hr className="border-gray-200" />
          <InterestsWidget interests={interests} />
          <hr className="border-gray-200" />
          <MarketingWidget
            marketing={marketing}
            onMarketingChange={handleMarketingChange}
            disabled={isUpdatingMarketing}
          />
          <hr className="border-gray-200" />
          <AccountWidget />
        </div>
        <JobEditModal />
        <InterestsEditModal initialInterests={interests} />
      </div>
    </div>
  );
}
