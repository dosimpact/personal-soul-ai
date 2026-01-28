import { useState, useEffect, useCallback } from "react";
import { toast } from "@/components/sonnar";
import type { Curation, CurationFormData, ContentFormData } from "../types";
import {
  getAllCuration,
  createCuration,
  updateCurationById,
  deleteCurationById,
} from "@/actions/flin-ai-supabase/curation.action";
import { formatDateToKST } from "@/lib/dayjs";

export function useCurationManagement() {
  const [curations, setCurations] = useState<Curation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 큐레이션 목록 조회
  const fetchCurations = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAllCuration();
      setCurations(data || []);
    } catch (error) {
      toast.error("큐레이션 조회 중 오류가 발생했습니다.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 컴포넌트 마운트 시 조회
  useEffect(() => {
    fetchCurations();
  }, [fetchCurations]);

  // 큐레이션 생성
  const createNewCuration = async (formData: CurationFormData) => {
    try {
      const newCuration = await createCuration({
        title: formData.title,
        subtitle: formData.subtitle,
        priority: formData.priority,
        active: false,
        video_ids: [],
        start_date: formatDateToKST(formData.start_date),
        end_date: formatDateToKST(formData.end_date),
      });

      if (newCuration) {
        setCurations((prev) => [...prev, newCuration]);
        toast.success("저장되었습니다.");
        return newCuration;
      }
    } catch (error) {
      toast.error("큐레이션 생성 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 큐레이션 수정
  const updateCuration = async (
    id: string,
    formData: Partial<CurationFormData>
  ) => {
    try {
      const updated = await updateCurationById(id, {
        title: formData.title,
        subtitle: formData.subtitle,
        priority: formData.priority,
        start_date: formatDateToKST(formData.start_date),
        end_date: formatDateToKST(formData.end_date),
      });

      if (updated) {
        setCurations((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
        toast.success("저장되었습니다.");
        return updated;
      }
    } catch (error) {
      toast.error("큐레이션 수정 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 콘텐츠 업데이트
  const updateContent = async (id: string, contentData: ContentFormData) => {
    try {
      const videoIds = [
        contentData.videoId1,
        contentData.videoId2,
        contentData.videoId3,
      ].filter(Boolean);

      if (videoIds.length !== 3) {
        toast.error("모든 콘텐츠를 등록해주세요");
        return;
      }

      const updated = await updateCurationById(id, {
        video_ids: videoIds,
      });

      if (updated) {
        setCurations((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
        toast.success("저장되었습니다.");
        return updated;
      }
    } catch (error) {
      toast.error("콘텐츠 업데이트 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 노출 상태 토글
  const toggleActive = async (id: string, currentActive: boolean) => {
    const curation = curations.find((c) => c.id === id);

    if (!curation) return;

    // video_ids가 3개가 아니면 노출 불가
    const videoIds = Array.isArray(curation.video_ids)
      ? curation.video_ids
      : [];

    if (!currentActive && videoIds.length !== 3) {
      toast.error("콘텐츠 추가/변경이 되지않아 노출할 수 없습니다");
      return;
    }

    try {
      const updated = await updateCurationById(id, {
        active: !currentActive,
      });

      if (updated) {
        setCurations((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
        toast.success(updated.active ? "노출되었습니다." : "미노출되었습니다.");
        return updated;
      }
    } catch (error) {
      toast.error("노출 상태 변경 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 큐레이션 삭제
  const deleteCuration = async (id: string) => {
    try {
      await deleteCurationById(id);
      // setCurations((prev) => prev.filter((c) => c.id !== id));
      await fetchCurations();
      toast.success("삭제되었습니다.");
    } catch (error) {
      toast.error("삭제 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 우선순위 일괄 업데이트
  const updatePriorities = async (updatedCurations: Curation[]) => {
    try {
      // 각 큐레이션의 priority를 업데이트
      const updatePromises = updatedCurations.map((curation) =>
        updateCurationById(curation.id, { priority: curation.priority })
      );

      await Promise.all(updatePromises);
      setCurations(updatedCurations);
      toast.success("노출 순서가 변경되었습니다.");
    } catch (error) {
      toast.error("노출 순서 변경 중 오류가 발생했습니다.");
      console.error(error);
      // 에러 발생 시 다시 조회
      await fetchCurations();
      throw error;
    }
  };

  return {
    curations,
    isLoading,
    fetchCurations,
    createNewCuration,
    updateCuration,
    updateContent,
    toggleActive,
    deleteCuration,
    updatePriorities,
  };
}
