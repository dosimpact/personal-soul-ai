"use client";

import { useCallback } from "react";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CurationCard } from "./curation-card";
import { AnnoyedIcon } from "@/components/icons/annoyed";
import { useLogger } from "@/lib/amplitude/use-amplitude-context";
import { AE } from "@/lib/amplitude/event-type";
import { useIntersectionObserver } from "@/components/hooks/use-intersection-observer";

import type { SummaryData } from "@/actions/flin-overmind/youtube-summarizer-v2.action";

export interface CurationVideo {
  id: string;
  thumbnailUrl: string;
  thumbnailUrlFallback: string; // fallback 썸네일 URL
  duration: string; // "25:59" 형식
  title: string;
  creator: string;
  subscriberCount: string; // "구독자 100만명" 형식
  viewCount: string; // "조회수 38만회" 형식
  badge?: string; // "AI" 같은 배지 텍스트 (optional)
  summary?: SummaryData | null; // 요약 정보 (optional)
}

export interface CurationLoggingData {
  topicId: string;
  topicTitle: string;
  topicSubtitle: string;
}

export interface CurationListProps {
  topicId: string;
  title: string;
  subtitle: string;
  videos: CurationVideo[];
  onQuickSummary?: (videoId: string) => void;
  onSummarizeNow?: (videoId: string) => void;
  onNotInterested?: () => void;
}

export function CurationList({
  topicId,
  title,
  subtitle,
  videos,
  onQuickSummary,
  onSummarizeNow,
  onNotInterested,
}: CurationListProps) {
  const { onEventLogging } = useLogger();

  // 뷰포트 노출 감지 및 impression 로깅
  const handleIntersect = useCallback(() => {
    const videoIds = videos.map((video) => video.id);
    onEventLogging(AE.curation.topic_view, {
      topic_id: topicId,
      topic_title: title,
      topic_subtitle: subtitle,
      video_ids: videoIds,
    });
  }, [topicId, title, subtitle, videos, onEventLogging]);

  const sectionRef = useIntersectionObserver<HTMLDivElement>({
    onIntersect: handleIntersect,
    threshold: 0.5, // 50% 이상 보일 때 트리거
    rootMargin: "0px",
    once: true, // 한 번만 실행
  });

  const handleNotInterested = () => {
    // 관심없는 주제 클릭 로깅
    const videoIds = videos.map((video) => video.id);
    onEventLogging(AE.curation.not_interest, {
      topic_id: topicId,
      topic_title: title,
      topic_subtitle: subtitle,
      video_ids: videoIds,
    });
    onNotInterested?.();
  };

  return (
    <div ref={sectionRef} className="w-full flex flex-col gap-4">
      {/* Header */}
      <div className="w-full flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#222222]">{title}</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 [&_svg]:size-5"
              >
                <MoreVertical color="#C7C7C7" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleNotInterested}>
                <AnnoyedIcon size={16} />
                <span className="text-sm">관심없는 주제예요</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-base font-medium text-[#848484]">{subtitle}</p>
      </div>

      {/* Video Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[30px] pb-4">
        {videos.map((video, index) => (
          <CurationCard
            key={video.id}
            video={video}
            logging={{
              topicId,
              topicTitle: title,
              topicSubtitle: subtitle,
              position: index + 1,
            }}
            onQuickSummary={onQuickSummary}
            onSummarizeNow={onSummarizeNow}
          />
        ))}
      </div>
    </div>
  );
}
