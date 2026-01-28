import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMarketing,
  updateMarketing,
} from "@/actions/flin-ai-supabase/profile.action";
import type { MarketingPreferences } from "../types/marketing.types";

/**
 * 마케팅 설정 로직 훅
 */
export function useMarketingSettings() {
  const [localMarketing, setLocalMarketing] = useState<MarketingPreferences>({
    email_marketing: false,
    sms_marketing: false,
  });

  const queryClient = useQueryClient();

  // 마케팅 설정 조회
  const {
    data,
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["marketing"],
    queryFn: async () => await getMarketing(),
    retry: 1,
    staleTime: 10 * 60 * 1000, // 10분
  });

  // 마케팅 설정 업데이트 뮤테이션
  const updateMutation = useMutation({
    mutationFn: updateMarketing,
    onSuccess: (result) => {
      if (result.success && result.data) {
        setLocalMarketing(result.data);
        // 캐시 무효화
        queryClient.invalidateQueries({ queryKey: ["marketing"] });
      }
    },
  });

  // React Query 결과를 로컬 상태에 동기화
  useEffect(() => {
    if (data?.success && data.data) {
      setLocalMarketing(data.data);
    }
  }, [data]);

  // 로컬 마케팅 설정 변경
  const updateLocalMarketing = (updates: Partial<MarketingPreferences>) => {
    const newMarketing = { ...localMarketing, ...updates };
    setLocalMarketing(newMarketing);
  };

  // 마케팅 설정 저장
  const saveMarketing = async () => {
    try {
      const result = await updateMutation.mutateAsync(localMarketing);
      return result;
    } catch (error) {
      console.error("마케팅 설정 저장 오류:", error);
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "저장 중 오류가 발생했습니다",
      };
    }
  };

  return {
    marketing: localMarketing,
    loading: isLoading || updateMutation.isPending,
    error: queryError?.message || updateMutation.error?.message,
    updateMarketing: updateLocalMarketing,
    saveMarketing,
    isSaving: updateMutation.isPending,
  };
}
