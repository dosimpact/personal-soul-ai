/**
 * 모달 타입 정의
 */
export type ModalType = "job" | "interests" | null;

/**
 * 모달 상태
 */
export interface ModalState {
  isOpen: boolean;
  type: ModalType;
}

/**
 * 모달 액션
 */
export interface ModalActions {
  openModal: (type: ModalType) => void;
  closeModal: () => void;
  toggleModal: (type: ModalType) => void;
}

/**
 * 태그 선택 상태
 */
export interface TagSelectionState {
  selectedItems: string[];
  minSelection: number;
  maxSelection: number;
}

/**
 * 태그 선택 액션
 */
export interface TagSelectionActions {
  toggleItem: (item: string) => void;
  setItems: (items: string[]) => void;
  clearSelection: () => void;
  isSelected: (item: string) => boolean;
  isValid: () => boolean;
}

/**
 * 모달 공통 Props
 */
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * 태그 선택 Props
 */
export interface TagSelectorProps {
  items: string[];
  selectedItems: string[];
  onToggle: (item: string) => void;
  minSelection?: number;
  maxSelection?: number;
  className?: string;
}
