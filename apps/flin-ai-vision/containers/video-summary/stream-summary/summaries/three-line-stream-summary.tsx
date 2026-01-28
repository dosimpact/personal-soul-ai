"use client";
import { Markdown } from "@/components/markdown/markdown-flin-tree-line";
import Loader from "@/components/ui/loader";
import Spacing from "@/components/ui/spacing";
import { RetryModal } from "../../widgets/retry-modal";
import { SummaryVoteWidget } from "../../widgets/summary-vote";
import { SkeletonSummary3Line } from "@/components/elements/skeleton-set";
import { CopyContent } from "../elements/copy-contetnt";

const ThreeLineStreamSummary = ({
  markdownText,
  isLoading,
  videoId,
  onReSummary,
}: {
  markdownText: string;
  isLoading?: boolean;
  videoId: string;
  onReSummary: () => void;
}) => {
  if (isLoading && !markdownText) {
    return (
      <section>
        <SkeletonSummary3Line />
      </section>
    );
  }

  return (
    <section>
      <div className="p-[24px] w-full bg-flin2-primary border border-flin2-border rounded-[12px]">
        <div className="text-[20px] font-bold">핵심 요약</div>
        <div className="h-[1px] bg-flin2-border my-2" />
        <div className="max-w-6xl mx-auto p-1 w-full">
          {markdownText && <Markdown>{markdownText}</Markdown>}

          {/* streaming loading */}
          {isLoading && <Loader className="my-4" size={10} />}

          {/* 초기 상태 */}
          {!markdownText && !isLoading && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                YouTube 비디오의 핵심 요약을 확인해보세요
              </p>
            </div>
          )}
        </div>
      </div>
      <Spacing height={20} />
      <SummaryVoteWidget
        videoId={videoId}
        summaryType={"summary_3line"}
        retrySlot={<RetryModal onRetry={onReSummary} />}
        copySlot={<CopyContent text={markdownText || ""} />}
      />
      <Spacing height={64} />
    </section>
  );
};

export default ThreeLineStreamSummary;
