"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Markdown } from "@/components/markdown/markdown";
import { CurationItem } from "./curation-item";
import type { CurationVideo } from "./curation-list";
import { useLogger } from "@/lib/amplitude/use-amplitude-context";
import { AE } from "@/lib/amplitude/event-type";
import type { CurationLoggingData } from "./curation-list";

export interface CurationCardLoggingData extends CurationLoggingData {
  position: number;
}

export interface CurationCardProps {
  video: CurationVideo;
  logging: CurationCardLoggingData;
  onQuickSummary?: (videoId: string) => void;
  onSummarizeNow?: (videoId: string) => void;
}

export function CurationCard({
  video,
  logging,
  onQuickSummary,
  onSummarizeNow,
}: CurationCardProps) {
  const router = useRouter();
  const { onEventLogging } = useLogger();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummaryDialogOpen, setIsSummaryDialogOpen] = useState(false);
  const [thumbnailSrc, setThumbnailSrc] = useState(video.thumbnailUrl);

  const hasSummary = video.summary !== null && video.summary !== undefined;
  const summaryText = video.summary?.summary || "";

  const handleCardClick = () => {
    // 모달이 열려있으면 카드 클릭 무시
    if (isModalOpen || isSummaryDialogOpen) {
      return;
    }
    // 카드 클릭 로깅
    onEventLogging(AE.curation.content_click, {
      topic_id: logging.topicId,
      topic_title: logging.topicTitle,
      topic_subtitle: logging.topicSubtitle,
      video_id: video.id,
      position: logging.position,
    });
    router.push(`/summary/video/${video.id}`);
  };

  const handleSummaryDialogChange = (open: boolean) => {
    setIsSummaryDialogOpen(open);
    setIsModalOpen(open);
  };

  const handleOpenSummaryDialog = () => {
    if (hasSummary) {
      handleSummaryDialogChange(true);
    }
  };

  return (
    <>
      <Card
        className="rounded-none w-full flex flex-col gap-5 overflow-hidden border-none shadow-none cursor-pointer group px-1"
        onClick={handleCardClick}
      >
        {/* Thumbnail */}
        <div className="relative w-full aspect-video rounded-[8.43px] overflow-hidden">
          <Image
            src={thumbnailSrc}
            alt={video.title}
            fill
            className="object-cover"
            onError={() => {
              // 첫 번째 이미지 로드 실패 시 fallback 사용
              if (thumbnailSrc !== video.thumbnailUrlFallback) {
                setThumbnailSrc(video.thumbnailUrlFallback);
              }
            }}
          />
          {/* Duration Badge */}
          <div className="absolute bottom-2 right-2 bg-[rgba(0,0,0,0.6)] text-white text-sm px-1 py-[1px] rounded">
            {video.duration}
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-4 w-full">
          <CurationItem
            video={video}
            logging={logging}
            onQuickSummary={onQuickSummary}
            onSummarizeNow={onSummarizeNow}
            onOpenSummaryDialog={handleOpenSummaryDialog}
          />
        </div>
      </Card>

      {/* 간편 요약 모달 */}
      <Dialog
        open={isSummaryDialogOpen}
        onOpenChange={handleSummaryDialogChange}
      >
        <DialogContent
          className="md:w-[540px] max-w-[540px] max-h-[80vh] overflow-y-auto md:rounded-[20px] bg-white p-0 gap-0 [&>button]:right-[30px] [&>button]:top-[30px] [&>button]:w-6 [&>button]:h-6 [&>button_svg]:w-6 [&>button_svg]:h-6"
          onPointerDownOutside={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleSummaryDialogChange(false);
          }}
          onInteractOutside={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <DialogHeader className="px-12 pt-8 pb-0 relative">
            <div className="flex items-center justify-center">
              <DialogTitle className="text-[26px] font-bold text-[#222222] leading-[36px]">
                간편 요약
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="px-12 pb-8 pt-8">
            {summaryText ? (
              <div className="w-full max-w-[444px]">
                <div className="text-base text-[#222222] leading-[22px] font-normal [&_*]:text-[#222222] [&_*]:leading-[22px]">
                  <Markdown>{summaryText}</Markdown>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">요약 정보가 없습니다.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
