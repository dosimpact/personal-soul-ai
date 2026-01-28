"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, RotateCw } from "lucide-react";
import type { VideoStatus, SummaryType } from "../types";
import { SUMMARY_TYPES, SUMMARY_LABELS } from "../types";
import { getStatusLabel, getStatusColor } from "../utils/video-status";

interface VideoProcessingStatusProps {
  videoIndex: number;
  status: VideoStatus;
  isCurrentlyProcessing: boolean;
  summaryContents: Partial<Record<SummaryType, string | null>>;
  expandedSummaries: Set<SummaryType>;
  onToggleExpanded: (summaryType: SummaryType, open: boolean) => void;
  onRestart?: () => void;
}

export function VideoProcessingStatus({
  videoIndex,
  status,
  isCurrentlyProcessing,
  summaryContents,
  expandedSummaries,
  onToggleExpanded,
  onRestart,
}: VideoProcessingStatusProps) {
  // 오류 상태인지 확인
  const hasError =
    status.scriptStatus === "error" ||
    status.titleTranslationStatus === "error" ||
    Object.values(status.summaries).some((s) => s === "error");

  return (
    <div
      className={`p-4 rounded-lg border ${
        isCurrentlyProcessing
          ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
          : hasError
            ? "border-red-500 bg-red-50 dark:bg-red-950"
            : "border-gray-200 dark:border-gray-800"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">
          콘텐츠 {videoIndex + 1}
          {isCurrentlyProcessing && (
            <span className="ml-2 text-xs text-blue-500">(처리 중...)</span>
          )}
          {hasError && !isCurrentlyProcessing && (
            <span className="ml-2 text-xs text-red-500">(오류 발생)</span>
          )}
        </span>
        <div className="flex items-center gap-2">
          {status.videoId && (
            <span className="text-xs text-muted-foreground">
              {status.videoId}
            </span>
          )}
          {hasError && !isCurrentlyProcessing && onRestart && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRestart}
              className="h-7 px-2 text-xs"
            >
              <RotateCw className="h-3 w-3 mr-1" />
              재시작
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-32">스크립트 수집:</span>
          <span className={getStatusColor(status.scriptStatus)}>
            {getStatusLabel(status.scriptStatus)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-32">타이틀 번역:</span>
          <span className={getStatusColor(status.titleTranslationStatus)}>
            {getStatusLabel(status.titleTranslationStatus)}
          </span>
        </div>

        <div className="space-y-2 mt-2">
          {SUMMARY_TYPES.map((summaryType) => {
            const content = summaryContents[summaryType];
            const isExpanded = expandedSummaries.has(summaryType);

            return (
              <Collapsible
                key={summaryType}
                open={isExpanded}
                onOpenChange={(open) => onToggleExpanded(summaryType, open)}
              >
                <div className="flex items-center gap-2">
                  <CollapsibleTrigger className="flex items-center gap-2 flex-1">
                    <span className="w-24 text-xs">
                      {SUMMARY_LABELS[summaryType]}:
                    </span>
                    <span
                      className={getStatusColor(status.summaries[summaryType])}
                    >
                      {getStatusLabel(status.summaries[summaryType])}
                    </span>
                    {content && (
                      <span className="ml-auto">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    )}
                  </CollapsibleTrigger>
                </div>
                {content && (
                  <CollapsibleContent className="mt-2">
                    <div className="p-3 bg-muted rounded-md text-xs max-h-48 overflow-y-auto">
                      <pre className="whitespace-pre-wrap break-words">
                        {content}
                      </pre>
                    </div>
                  </CollapsibleContent>
                )}
              </Collapsible>
            );
          })}
        </div>
      </div>
    </div>
  );
}
