import { useQuery } from "@tanstack/react-query";
import { getActiveCurations } from "@/actions/flin-ai-supabase/curation.action";
import type { CurationEntity } from "@/lib/supabase/types/entity";

/**
 * 활성 큐레이션 데이터 관리 훅
 */
export function useCurations() {
  const {
    data,
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["curations", "active"],
    queryFn: async () => getActiveCurations(),
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5분
  });

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "큐레이션 로드 중 오류가 발생했습니다"
    : null;

  return {
    curations: (data || []) as CurationEntity[],
    loading: isLoading,
    error,
    refetch,
  };
}
