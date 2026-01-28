import React, { useMemo } from "react";
import { getAllInterestOptions } from "@/containers/profile/modal/utils/interests.utils";
import { INTEREST_SELECTION_LIMITS } from "@/containers/profile/modal/types/interests.types";
import { cn } from "@/lib/utils";

interface InterestButtonProps {
  interest: string;
  isSelected: boolean;
  canSelect: boolean;
  isSubmitting: boolean;
  onToggle: (interest: string) => void;
  paddingClassName?: string;
}

/**
 * 관심사 버튼 컴포넌트
 */
function InterestButton({
  interest,
  isSelected,
  canSelect,
  isSubmitting,
  onToggle,
  paddingClassName = "py-2 px-3 md:px-5 md:py-[6px]",
}: InterestButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(interest)}
      disabled={!canSelect || isSubmitting}
      className={cn(
        "flex items-center gap-[4px]",
        paddingClassName,
        "h-10 md:h-12 rounded-[36px]",
        "text-[16px] leading-[32px] font-medium transition-all duration-200",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isSelected
          ? "bg-flin-purple-4 text-white border border-flin-purple-4"
          : "bg-white text-[#191919] border border-[#c6c6c6] hover:border-flin-purple-4"
      )}
    >
      <span className={cn(isSelected ? "font-semibold" : "font-normal")}>
        {interest}
      </span>
    </button>
  );
}

/**
 * 관심사를 행별로 그룹화하는 함수
 * 홀수 행(1행, 3행, 5행...): 4개씩
 * 짝수 행(2행, 4행, 6행...): 3개씩
 */
function groupInterestsByRows(interests: string[]): string[][] {
  const rows: string[][] = [];
  let currentIndex = 0;
  let rowIndex = 0;

  while (currentIndex < interests.length) {
    // 홀수 행(1행, 3행, 5행...)은 4개, 짝수 행(2행, 4행, 6행...)은 3개
    const itemsPerRow = rowIndex % 2 === 0 ? 4 : 3;
    const row = interests.slice(currentIndex, currentIndex + itemsPerRow);
    rows.push(row);
    currentIndex += itemsPerRow;
    rowIndex++;
  }

  return rows;
}

interface InterestsSelectionWidgetProps {
  selectedInterests: string[];
  onToggleInterest: (interest: string) => void;
  isSubmitting?: boolean;
  className?: string;
  showGroupedLayout?: boolean; // 데스크톱에서 그룹화된 레이아웃 사용 여부
}

/**
 * 관심사 선택 위젯
 * 모달과 페이지에서 공통으로 사용할 수 있는 관심사 선택 UI
 */
export function InterestsSelectionWidget({
  selectedInterests,
  onToggleInterest,
  isSubmitting = false,
  className,
  showGroupedLayout = true,
}: InterestsSelectionWidgetProps) {
  const interestOptions = getAllInterestOptions();

  // 관심사를 행별로 그룹화 (홀수 행: 4개, 짝수 행: 3개)
  const groupedInterests = useMemo(
    () => groupInterestsByRows(interestOptions),
    [interestOptions]
  );

  // 관심사 버튼 렌더링 헬퍼 함수
  const renderInterestButton = (
    interest: string,
    paddingClassName?: string
  ) => {
    const isSelected = selectedInterests.includes(interest);
    const canSelect =
      isSelected || selectedInterests.length < INTEREST_SELECTION_LIMITS.MAX;

    return (
      <InterestButton
        key={interest}
        interest={interest}
        isSelected={isSelected}
        canSelect={canSelect}
        isSubmitting={isSubmitting}
        onToggle={onToggleInterest}
        paddingClassName={paddingClassName}
      />
    );
  };

  return (
    <div className={className}>
      {/* 모바일: 원래 버전 (flex-wrap) */}
      {showGroupedLayout && (
        <div className="flex md:hidden flex-wrap items-center justify-center gap-[10px]">
          {interestOptions.map((interest) =>
            renderInterestButton(interest, "py-2 px-3 md:px-5 md:py-[6px]")
          )}
        </div>
      )}

      {/* 데스크톱: 그룹화된 버전 */}
      {showGroupedLayout && (
        <div className="hidden md:flex flex-col items-center gap-[24px]">
          {groupedInterests.map((row) => (
            <div
              key={row[0]}
              className="flex items-center justify-center gap-[10px]"
            >
              {row.map((interest) =>
                renderInterestButton(interest, "py-2 px-2 md:px-5 md:py-[6px]")
              )}
            </div>
          ))}
        </div>
      )}

      {/* 단순 레이아웃 (그룹화 없음) */}
      {!showGroupedLayout && (
        <div className="flex flex-wrap items-center justify-center gap-[10px]">
          {interestOptions.map((interest) =>
            renderInterestButton(interest, "py-2 px-3 md:px-5 md:py-[6px]")
          )}
        </div>
      )}
    </div>
  );
}
