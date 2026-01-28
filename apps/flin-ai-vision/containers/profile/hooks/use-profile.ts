import { useQuery } from "@tanstack/react-query";
import { getProfile } from "@/actions/flin-ai-supabase/profile.action";
import { transformProfileForDisplay } from "../utils/profile.utils";

/**
 * 프로필 데이터 관리 훅
 * React Query만 사용, Zustand 제거
 */
export function useProfile() {
  const {
    data,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5분
  });

  // 데이터 변환
  const profile =
    data?.success && data.data
      ? transformProfileForDisplay({
          profile: data.data.profile,
          user: data.data.user,
        })
      : null;

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "프로필 로드 중 오류가 발생했습니다"
    : data && !data.success
      ? data.message
      : null;

  return {
    profile,
    loading: isLoading,
    error,
    refetch,
  };
}

/**
 * 프로필 새로고침 훅
 */
export function useProfileRefresh() {
  const { refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => await getProfile(),
    enabled: false, // 수동으로만 실행
  });

  const refreshProfile = async () => {
    try {
      await refetch();
      return { success: true };
    } catch (error) {
      console.error("프로필 새로고침 오류:", error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "새로고침 중 오류가 발생했습니다",
      };
    }
  };

  return { refreshProfile };
}
