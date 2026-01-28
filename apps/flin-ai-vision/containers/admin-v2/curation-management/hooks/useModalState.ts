import { useState } from "react";
import type { Curation } from "../types";

export function useModalState() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [selectedCuration, setSelectedCuration] = useState<Curation | null>(
    null
  );

  const openCreateModal = () => {
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
  };

  const openEditModal = (curation: Curation) => {
    setSelectedCuration(curation);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedCuration(null);
  };

  const openContentModal = (curation: Curation) => {
    setSelectedCuration(curation);
    setIsContentModalOpen(true);
  };

  const closeContentModal = () => {
    setIsContentModalOpen(false);
    setSelectedCuration(null);
  };

  return {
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
  };
}
