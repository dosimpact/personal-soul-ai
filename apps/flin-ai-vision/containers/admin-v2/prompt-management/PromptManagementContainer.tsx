"use client";

import { usePromptManagement } from "./hooks/usePromptManagement";
import { usePromptStore } from "./store/usePromptStore";
import { PromptFilter } from "./elements/PromptFilter";
import { CreatePromptModal } from "./elements/CreatePromptModal";
import { PromptList } from "./widgets/PromptList";
import type { PromptManagement } from "./types";

export default function PromptManagementContainer() {
  const {
    prompts,
    filterVersion,
    setFilterVersion,
    isLoading,
    updatePrompt,
    createPrompt,
  } = usePromptManagement();

  const {
    editingPrompt,
    setEditingPrompt,
    isCreateModalOpen,
    setIsCreateModalOpen,
    createForm,
    setCreateForm,
    closeCreateModal,
  } = usePromptStore();

  // 프롬프트 수정
  const handleUpdatePrompt = async (prompt: PromptManagement) => {
    try {
      await updatePrompt(prompt);
      setEditingPrompt(null);
    } catch (error) {
      // 에러는 이미 훅에서 처리됨
    }
  };

  // 새 프롬프트 생성
  const handleCreatePrompt = async () => {
    try {
      await createPrompt(createForm);
      closeCreateModal();
    } catch (error) {
      // 에러는 이미 훅에서 처리됨
    }
  };

  // 폼 필드 변경
  const handleFormChange = (field: keyof typeof createForm, value: string) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
  };

  // 편집 중인 프롬프트 필드 변경
  const handleEditingChange = (
    field: keyof PromptManagement,
    value: string
  ) => {
    if (editingPrompt) {
      setEditingPrompt({ ...editingPrompt, [field]: value });
    }
  };

  // 편집 토글
  const handleEditToggle = (prompt: PromptManagement) => {
    setEditingPrompt(editingPrompt?.id === prompt.id ? null : prompt);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
          프롬프트 관리
        </h1>
        <CreatePromptModal
          isOpen={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
          createForm={createForm}
          onFormChange={handleFormChange}
          onSubmit={handleCreatePrompt}
          onCancel={closeCreateModal}
        />
      </div>

      {/* 필터 섹션 */}
      <PromptFilter
        filterVersion={filterVersion}
        onFilterChange={setFilterVersion}
        onFilterReset={() => setFilterVersion("")}
      />

      {/* 프롬프트 목록 */}
      <PromptList
        prompts={prompts}
        isLoading={isLoading}
        editingPrompt={editingPrompt}
        onEditToggle={handleEditToggle}
        onUpdate={handleUpdatePrompt}
        onEditingChange={handleEditingChange}
      />
    </div>
  );
}
