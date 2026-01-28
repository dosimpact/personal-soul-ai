import { YoutubeIcon } from "@/components/icons/youtube";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function VideoTitle({
  children,
  videoId,
  isLoading,
  className,
}: {
  children: ReactNode;
  videoId?: string;
  isLoading?: boolean;
  className?: string;
}) {
  if (!videoId) return <div>{children}</div>;

  return (
    <div
      className={cn(
        `w-full h-12 flex gap-[10px] flex-row items-center px-[12px] md:px-[20px] 
      border-b border-[#E5E5EA]`,
        className
      )}
    >
      <span className="shrink-0 scale-75 md:scale-100">
        <YoutubeIcon size={20} fill="EC003F" />
      </span>
      {isLoading ? (
        <Skeleton className="h-4 min-w-[150px] md:min-w-[300px] bg-slate-200" />
      ) : (
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noreferrer"
          // className="w-full
          // text-[14px] md:text-[20px] font-medium hover:underline inline-block truncate  "
          className="flex-1 min-w-0 
  text-[14px] font-medium hover:underline truncate"
        >
          {children}
        </a>
      )}
    </div>
  );
}
