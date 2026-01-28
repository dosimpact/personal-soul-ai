"use client";

import { Button } from "@/components/ui/button";
import type { CurationVideo } from "./curation-list";
import { cn } from "@/lib/utils";
import {
  formatNumberWithSuffix,
  parseKoreanNumberString,
} from "@/components/utils/formatter";
import { StarsIcon } from "@/components/icons/basic";
import { useLogger } from "@/lib/amplitude/use-amplitude-context";
import { AE } from "@/lib/amplitude/event-type";
import type { CurationCardLoggingData } from "./curation-card";

export interface CurationItemProps {
  video: CurationVideo;
  logging: CurationCardLoggingData;
  onQuickSummary?: (videoId: string) => void;
  onSummarizeNow?: (videoId: string) => void;
  onOpenSummaryDialog?: () => void;
}

export function CurationItem({
  video,
  logging,
  onQuickSummary,
  onSummarizeNow,
  onOpenSummaryDialog,
}: CurationItemProps) {
  const { onEventLogging } = useLogger();
  const formattedSubscriberCount = formatNumberWithSuffix(
    parseKoreanNumberString(video.subscriberCount)
  );
  const formattedViewCount = formatNumberWithSuffix(
    parseKoreanNumberString(video.viewCount)
  );

  const hasSummary = video.summary !== null && video.summary !== undefined;

  const handleQuickSummaryClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    // 간편 요약 버튼 클릭 로깅
    onEventLogging(AE.curation.one_line_click, {
      topic_id: logging.topicId,
      topic_title: logging.topicTitle,
      topic_subtitle: logging.topicSubtitle,
      video_id: video.id,
      position: logging.position,
    });
    onOpenSummaryDialog?.();
    onQuickSummary?.(video.id);
  };

  const handleSummarizeNowClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    // 지금 요약하기 버튼 클릭 로깅
    onEventLogging(AE.curation.content_click, {
      topic_id: logging.topicId,
      topic_title: logging.topicTitle,
      topic_subtitle: logging.topicSubtitle,
      video_id: video.id,
      position: logging.position,
    });
    onSummarizeNow?.(video.id);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Title Section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <h3 className="text-xl font-bold text-[#333333] leading-[135%] flex-1 group-hover:underline line-clamp-2 min-h-[0px] sm:min-h-[54px]">
            {video.title}
          </h3>
        </div>

        {/* Creator Info */}
        <div className="hidden md:block w-full truncate">
          <span className="text-sm text-[#8C8C8C]">
            <span className="font-medium">{video.creator}</span>
            <span className="text-[#8C8C8C] mx-1">•</span>
            <span>구독자 {formattedSubscriberCount}</span>
            <span className="text-[#8C8C8C] mx-1">•</span>
            <span>조회수 {formattedViewCount}</span>
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        className="flex gap-[10px] w-full"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.stopPropagation();
          }
        }}
      >
        <Button
          variant="outline"
          disabled={!hasSummary}
          className={cn(
            "h-10 sm:h-12 rounded border border-[#C6C6C6] bg-white",
            "hover:bg-gray-50 text-[#333333] font-bold text-sm leading-[135%]",
            "flex items-center gap-2 flex-[1] min-w-[105px] ",
            !hasSummary && "opacity-50 cursor-not-allowed"
          )}
          onClick={handleQuickSummaryClick}
        >
          <StarsIcon size={20} className="text-[#787878]" />
          <span>간편 요약</span>
        </Button>
        <Button
          variant="outline"
          className={cn(
            "h-10 sm:h-12 rounded border border-flin-purple-4 bg-white",
            "hover:bg-purple-50 hover:text-flin-purple-4 text-flin-purple-4 font-bold text-sm leading-[135%]",
            "flex-[2] min-w-[105px]"
          )}
          onClick={handleSummarizeNowClick}
        >
          지금 요약하기 →
        </Button>
      </div>
    </div>
  );
}
