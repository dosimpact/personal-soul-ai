"use client";
import { Markdown } from "@/components/markdown/markdown-article";
import Loader from "@/components/ui/loader";
import Spacing from "@/components/ui/spacing";
import { SummaryVoteWidget } from "../../widgets/summary-vote";
import { RetryModal } from "../../widgets/retry-modal";
import { SkeletonSummaryArticle } from "@/components/elements/skeleton-set";
import { CopyContent } from "../elements/copy-contetnt";

const ArticleStreamSummary = ({
  textContent,
  isLoading,
  videoId,
  onReSummary,
}: {
  textContent?: string;
  isLoading?: boolean;
  videoId: string;
  onReSummary: () => void;
}) => {
  if (isLoading && !textContent) {
    return (
      <section>
        <SkeletonSummaryArticle />
      </section>
    );
  }

  return (
    <div className="min-h-screen leading-[1.5]">
      <div className="max-w-6xl mx-auto">
        {/* text stream 결과 표시 */}
        {textContent && (
          <div className="">
            <div className="prose dark:prose-invert max-w-none">
              <Markdown>{textContent}</Markdown>
            </div>
          </div>
        )}

        {/* text stream 로딩 상태 표시 */}
        {isLoading && <Loader size={10} />}

        {/* text stream 초기 상태 표시 */}
        {!textContent && !isLoading && (
          <div className="text-center py-12">
            <p className="text-base text-gray-600 dark:text-gray-400">
              비디오의 아티클 요약을 확인해보세요
            </p>
          </div>
        )}
      </div>
      <SummaryVoteWidget
        videoId={videoId}
        summaryType={"summary_article"}
        retrySlot={<RetryModal onRetry={onReSummary} />}
        copySlot={<CopyContent text={textContent || ""} />}
      />
      <Spacing height={64} />
    </div>
  );
};

export default ArticleStreamSummary;
