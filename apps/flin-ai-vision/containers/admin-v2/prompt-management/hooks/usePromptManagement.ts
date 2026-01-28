import { useState, useEffect, useCallback } from "react";
import { toast } from "@/components/sonnar";
import type { PromptManagement, PromptUpsertRequest } from "../types";
import {
  getAllPrompts,
  upsertPrompt,
} from "@/actions/flin-overmind/prompt-management.action";

export function usePromptManagement() {
  const [prompts, setPrompts] = useState<PromptManagement[]>([]);
  const [filterVersion, setFilterVersion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // 프롬프트 목록 조회
  const fetchPrompts = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAllPrompts(filterVersion);
      setPrompts(data);
    } catch (error) {
      toast.error("프롬프트 조회 중 오류가 발생했습니다.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [filterVersion]);

  // 컴포넌트 마운트 시 프롬프트 조회
  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  // 프롬프트 수정
  const updatePrompt = async (prompt: PromptManagement) => {
    try {
      const updatedPrompt = await upsertPrompt({
        prompt_version: prompt.prompt_version,
        prompt_type: prompt.prompt_type || "",
        system_prompt: prompt.system_prompt || "",
      });

      // 목록 업데이트
      setPrompts((prev) =>
        prev.map((p) => (p.id === updatedPrompt.id ? updatedPrompt : p))
      );
      toast.success("프롬프트가 성공적으로 수정되었습니다.");
      return updatedPrompt;
    } catch (error) {
      toast.error("프롬프트 수정 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  // 새 프롬프트 생성
  const createPrompt = async (createForm: PromptUpsertRequest) => {
    try {
      const newPrompt = await upsertPrompt(createForm);
      setPrompts((prev) => [...prev, newPrompt]);
      toast.success("새 프롬프트가 성공적으로 생성되었습니다.");
      return newPrompt;
    } catch (error) {
      toast.error("프롬프트 생성 중 오류가 발생했습니다.");
      console.error(error);
      throw error;
    }
  };

  return {
    prompts,
    filterVersion,
    setFilterVersion,
    isLoading,
    updatePrompt,
    createPrompt,
    fetchPrompts,
  };
}
