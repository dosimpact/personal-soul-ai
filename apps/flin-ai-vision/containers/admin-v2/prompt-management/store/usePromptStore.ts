import { useState } from "react";
import type { PromptManagement, PromptUpsertRequest } from "../types";
import { PROMPT_TYPES } from "../types";

export function usePromptStore() {
  const [editingPrompt, setEditingPrompt] = useState<PromptManagement | null>(
    null,
  );
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState<PromptUpsertRequest>({
    prompt_version: "",
    prompt_type: PROMPT_TYPES[0], // 첫 번째 선택지를 기본값으로 설정
    system_prompt: "",
  });

  const resetCreateForm = () => {
    setCreateForm({
      prompt_version: "",
      prompt_type: PROMPT_TYPES[0], // 첫 번째 선택지를 기본값으로 설정
      system_prompt: "",
    });
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    resetCreateForm();
  };

  return {
    editingPrompt,
    setEditingPrompt,
    isCreateModalOpen,
    setIsCreateModalOpen,
    createForm,
    setCreateForm,
    resetCreateForm,
    closeCreateModal,
  };
}
