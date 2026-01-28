import type React from "react";
import { cn } from "@/lib/utils";
import type { TagSelectorProps } from "../types/modal.types";

export function TagSelector({
  items,
  selectedItems,
  onToggle,
  minSelection = 0,
  maxSelection = Number.POSITIVE_INFINITY,
  className,
}: TagSelectorProps) {
  const handleItemClick = (item: string) => {
    const isSelected = selectedItems.includes(item);

    if (isSelected) {
      // 선택 해제
      onToggle(item);
    } else {
      // 선택 추가 (최대 개수 체크)
      if (selectedItems.length < maxSelection) {
        onToggle(item);
      }
    }
  };

  const getItemClassName = (item: string) => {
    const isSelected = selectedItems.includes(item);

    return cn(
      "px-3 py-2 rounded-full border transition-colors cursor-pointer text-sm font-medium",
      "hover:border-purple-400 transition-all duration-200",
      isSelected
        ? "bg-purple-600 text-white border-purple-600 hover:bg-purple-700"
        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50",
      className
    );
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => handleItemClick(item)}
            className={getItemClassName(item)}
            disabled={
              !selectedItems.includes(item) &&
              selectedItems.length >= maxSelection
            }
          >
            {item}
            {selectedItems.includes(item) && (
              <span className="ml-1 text-white">✓</span>
            )}
          </button>
        ))}
      </div>

      {/* 선택 개수 표시 */}
      {minSelection > 0 || maxSelection < Number.POSITIVE_INFINITY ? (
        <div className="text-xs text-gray-500 mt-2 text-center">
          {selectedItems.length}/{maxSelection}개 선택됨
          {selectedItems.length < minSelection && (
            <span className="text-red-500 ml-1">
              (최소 {minSelection}개 필요)
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
