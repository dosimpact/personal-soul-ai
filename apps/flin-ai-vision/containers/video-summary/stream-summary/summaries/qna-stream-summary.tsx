"use client";
import { Markdown } from "@/components/markdown/markdown-qna";
import Loader from "@/components/ui/loader";
import Spacing from "@/components/ui/spacing";
import { RetryModal } from "../../widgets/retry-modal";
import { SummaryVoteWidget } from "../../widgets/summary-vote";
import { SkeletonSummaryQnA } from "@/components/elements/skeleton-set";
import { CopyContent } from "../elements/copy-contetnt";

const QnAStreamSummary = ({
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
        <SkeletonSummaryQnA />
      </section>
    );
  }

  return (
    <section>
      <div className="max-w-4xl">
        {/* qna stream summary */}
        {markdownText && <Markdown>{markdownText}</Markdown>}

        {/* streaming 로딩 상태 표시 */}
        {isLoading && <Loader size={10} />}

        {/* 초기 상태 */}
        {!markdownText && !isLoading && (
          <div className="text-center py-12">
            <p className="text-base text-gray-600 dark:text-gray-400">
              비디오의 사고 확장 노트 Q&A 요약을 확인해보세요
            </p>
          </div>
        )}
      </div>
      {/* vote & retry modal */}
      <SummaryVoteWidget
        videoId={videoId}
        summaryType={"summary_qna"}
        retrySlot={<RetryModal onRetry={onReSummary} />}
        copySlot={<CopyContent text={markdownText || ""} />}
      />
      <Spacing height={64} />
    </section>
  );
};

export default QnAStreamSummary;
