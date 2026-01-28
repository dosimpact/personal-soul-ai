import { useCallback, useMemo } from "react";
import type {
  TagSelectionState,
  TagSelectionActions,
} from "../types/modal.types";
import { validateInterestSelection } from "../utils/interests.utils";

/**
 * 태그 선택 로직 훅 (덕 패턴)
 */
export function useTagSelection(
  selectedItems: string[],
  onToggle: (item: string) => void,
  minSelection: number = 0,
  maxSelection: number = Number.POSITIVE_INFINITY
) {
  const toggleItem = useCallback(
    (item: string) => {
      onToggle(item);
    },
    [onToggle]
  );

  const setItems = useCallback(
    (items: string[]) => {
      // 직접 설정은 부모 컴포넌트에서 처리
      for (const item of items) {
        if (!selectedItems.includes(item)) {
          onToggle(item);
        }
      }
    },
    [selectedItems, onToggle]
  );

  const clearSelection = useCallback(() => {
    for (const item of selectedItems) {
      onToggle(item);
    }
  }, [selectedItems, onToggle]);

  const isSelected = useCallback(
    (item: string) => {
      return selectedItems.includes(item);
    },
    [selectedItems]
  );

  const isValid = useCallback(() => {
    return (
      selectedItems.length >= minSelection &&
      selectedItems.length <= maxSelection
    );
  }, [selectedItems.length, minSelection, maxSelection]);

  const validation = useMemo(() => {
    if (selectedItems.length < minSelection) {
      return {
        isValid: false,
        error: `최소 ${minSelection}개를 선택해주세요`,
        selectedCount: selectedItems.length,
      };
    }

    if (selectedItems.length > maxSelection) {
      return {
        isValid: false,
        error: `최대 ${maxSelection}개까지 선택할 수 있습니다`,
        selectedCount: selectedItems.length,
      };
    }

    return {
      isValid: true,
      selectedCount: selectedItems.length,
    };
  }, [selectedItems.length, minSelection, maxSelection]);

  const actions: TagSelectionActions = {
    toggleItem,
    setItems,
    clearSelection,
    isSelected,
    isValid,
  };

  return {
    ...validation,
    actions,
    selectedItems,
  };
}
