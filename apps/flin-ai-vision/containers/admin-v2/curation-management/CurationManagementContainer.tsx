"use client";

import { Button } from "@/components/ui/button";
import { useCurationManagement } from "./hooks/useCurationManagement";
import { useModalState } from "./hooks/useModalState";
import { CurationListWidget } from "./widgets/CurationListWidget";
import { CreateCurationModal } from "./widgets/CreateCurationModal";
import { EditCurationModal } from "./widgets/EditCurationModal";
import { ManageContentModal } from "./widgets/ManageContentModal";
import { useConfirmModalStore } from "@/containers/modals/store/confirm-modal-store";

function CurationManagementContainer() {
  const {
    curations,
    isLoading,
    createNewCuration,
    updateCuration,
    updateContent,
    toggleActive,
    deleteCuration,
    updatePriorities,
  } = useCurationManagement();

  const {
    isCreateModalOpen,
    isEditModalOpen,
    isContentModalOpen,
    selectedCuration,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    openContentModal,
    closeContentModal,
  } = useModalState();

  const { setIsOpen: setConfirmModalOpen, setClose } = useConfirmModalStore();

  const handleDelete = (id: string) => {
    setConfirmModalOpen({
      mainTitle: "삭제 확인",
      subTitle: "삭제 시 복구 불가합니다. 삭제 하시겠습니까?",
      onOk: async () => {
        await deleteCuration(id);
        setClose();
      },
      onOkText: "삭제",
      onCancel: () => {
        setClose();
      },
      onCancelText: "취소",
    });
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">큐레이션 관리</h1>
          <p className="text-muted-foreground mt-2">
            메인 홈페이지에 노출될 주제와 콘텐츠를 관리합니다.
          </p>
        </div>
        <Button onClick={openCreateModal}>주제 생성</Button>
      </div>

      <CurationListWidget
        curations={curations}
        isLoading={isLoading}
        onToggleActive={toggleActive}
        onManageContent={openContentModal}
        onEdit={openEditModal}
        onDelete={handleDelete}
        onPriorityChange={updatePriorities}
      />

      <CreateCurationModal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onSuccess={async (formData) => {
          await createNewCuration(formData);
        }}
      />

      <EditCurationModal
        key={selectedCuration?.id}
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        curation={selectedCuration}
        onSuccess={async (formData) => {
          if (selectedCuration) {
            await updateCuration(selectedCuration.id, formData);
          }
        }}
      />

      <ManageContentModal
        isOpen={isContentModalOpen}
        onClose={closeContentModal}
        curation={selectedCuration}
        onSuccess={async (contentData) => {
          if (selectedCuration) {
            await updateContent(selectedCuration.id, contentData);
          }
        }}
      />
    </div>
  );
}

export default CurationManagementContainer;
