import OutLink from "@/components/elements/out-link";
import { SkeletonH1, SkeletonTags } from "@/components/elements/skeleton-set";
import { Converter } from "@/components/hoc/Converter";
import { Skeleton } from "@/components/ui/skeleton";
import Spacing from "@/components/ui/spacing";
import { formatNumberWithSuffix } from "@/components/utils/formatter";
import { formatDate, formatUploadDate } from "@/lib/dayjs";

interface SummaryTitleProps {
  title: string;
  tags?: string[];
  author?: string;
  channelUrl?: string;
  subscriberCount?: number;
  viewCount?: number;
  uploadDate?: string;
  isLoading?: boolean;
}

function SummaryTitle({
  title,
  tags = [],
  author,
  channelUrl,
  subscriberCount,
  viewCount,
  uploadDate,
  isLoading,
}: SummaryTitleProps) {
  return (
    <div className="mb-4 sm:mb-8">
      {/* Tags Section */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="p-1 bg-[#777777] text-white text-[12px] rounded-[4px] leading-[16px] inline-block"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <Spacing height={16} />
      {/* Main Title */}
      <Converter isLoading={isLoading} loadingFallback={<SkeletonH1 />}>
        <h1 className="text-[32px] font-bold text-gray-900 dark:text-white leading-[1.25]">
          {title}
        </h1>
      </Converter>

      <Spacing height={12} />
      {/* Metadata Section */}
      <Converter isLoading={isLoading} loadingFallback={<SkeletonTags />}>
        {(author || subscriberCount || viewCount || uploadDate) && (
          <div className="flex flex-wrap items-center gap-1 text-sm text-gray-600 dark:text-gray-400 ">
            {author && (
              <>
                <OutLink href={channelUrl ?? "#"}>{author}</OutLink>
                {(subscriberCount || viewCount || uploadDate) && <span>•</span>}
              </>
            )}
            {subscriberCount && (
              <>
                <span>구독자 {formatNumberWithSuffix(subscriberCount)}</span>
                {(viewCount || uploadDate) && <span>•</span>}
              </>
            )}
            {viewCount && (
              <>
                <span>조회수 {formatNumberWithSuffix(viewCount)}</span>
                {uploadDate && <span>•</span>}
              </>
            )}
            {uploadDate && <span>{formatUploadDate(uploadDate)}</span>}
          </div>
        )}
      </Converter>
    </div>
  );
}

export default SummaryTitle;
