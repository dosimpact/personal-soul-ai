import React, { useMemo } from "react";
import { cn } from "@/lib/utils";

interface InflowChannelSelectionWidgetProps {
  selectedChannel: string | null;
  onSelectChannel: (channel: string) => void;
  isSubmitting?: boolean;
  className?: string;
}

/**
 * 유입경로 선택 옵션
 */
const INFLOW_CHANNELS = [
  "친구 또는 동료",
  "뉴스레터, 블로그 또는 팟캐스트",
  "Google 또는 기타 검색",
  "TikTok",
  "인스타그램 또는 페이스북",
  "유튜브",
  "링크드인",
  "트위터/X",
  "기타",
];

/**
 * 유입경로를 행별로 그룹화하는 함수
 * 홀수 행(1행, 3행, 5행...): 4개씩
 * 짝수 행(2행, 4행, 6행...): 3개씩
 */
function groupChannelsByRows(channels: string[]): string[][] {
  const rows: string[][] = [];
  let currentIndex = 0;
  let rowIndex = 0;

  while (currentIndex < channels.length) {
    // 홀수 행(1행, 3행, 5행...)은 4개, 짝수 행(2행, 4행, 6행...)은 3개
    const itemsPerRow = rowIndex % 2 === 0 ? 4 : 3;
    const row = channels.slice(currentIndex, currentIndex + itemsPerRow);
    rows.push(row);
    currentIndex += itemsPerRow;
    rowIndex++;
  }

  return rows;
}

/**
 * 유입경로 선택 위젯
 * 온보딩 페이지에서 사용할 수 있는 유입경로 선택 UI
 */
export function InflowChannelSelectionWidget({
  selectedChannel,
  onSelectChannel,
  isSubmitting = false,
  className,
}: InflowChannelSelectionWidgetProps) {
  // 유입경로를 행별로 그룹화 (홀수 행: 4개, 짝수 행: 3개)
  const groupedChannels = useMemo(
    () => groupChannelsByRows(INFLOW_CHANNELS),
    []
  );

  return (
    <div className={className}>
      <section>
        {/* 모바일: flex-wrap으로 배치 */}
        <div className="flex md:hidden flex-wrap items-center justify-center gap-[10px]">
          {INFLOW_CHANNELS.map((channel) => {
            const isSelected = selectedChannel === channel;
            return (
              <button
                key={channel}
                type="button"
                onClick={() => onSelectChannel(channel)}
                disabled={isSubmitting}
                className={cn(
                  "flex items-center gap-[4px] py-2 px-3 md:px-5 md:py-[6px]",
                  "h-10 md:h-12 rounded-[36px]",
                  "text-[16px] leading-[20px] font-medium transition-all duration-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  isSelected
                    ? "bg-flin-purple-4 text-white border border-flin-purple-4"
                    : "bg-white text-[#191919] border border-[#c6c6c6] hover:border-flin-purple-4"
                )}
              >
                <span className={isSelected ? "font-semibold" : "font-normal"}>
                  {channel}
                </span>
              </button>
            );
          })}
        </div>

        {/* 데스크톱: 그룹화된 버전 */}
        <div className="hidden md:flex flex-col items-center gap-[24px]">
          {groupedChannels.map((row) => (
            <div
              key={row[0]}
              className="flex items-center justify-center gap-[10px]"
            >
              {row.map((channel) => {
                const isSelected = selectedChannel === channel;
                return (
                  <button
                    key={channel}
                    type="button"
                    onClick={() => onSelectChannel(channel)}
                    disabled={isSubmitting}
                    className={cn(
                      "flex items-center gap-[4px] py-2 px-2 md:px-5 md:py-[6px]",
                      "h-10 md:h-12 rounded-[36px]",
                      "text-[16px] leading-[20px] font-medium transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      isSelected
                        ? "bg-flin-purple-4 text-white border border-flin-purple-4"
                        : "bg-white text-[#191919] border border-[#c6c6c6] hover:border-flin-purple-4"
                    )}
                  >
                    <span
                      className={isSelected ? "font-semibold" : "font-normal"}
                    >
                      {channel}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
