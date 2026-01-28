import React from "react";
import { getJobCategories } from "@/containers/profile/modal/utils/job.utils";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface JobSelectionWidgetProps {
  selectedJob: string | null;
  onSelectJob: (job: string) => void;
  isSubmitting?: boolean;
  className?: string;
  showScrollArea?: boolean;
}

/**
 * 직무 선택 위젯
 * 모달과 페이지에서 공통으로 사용할 수 있는 직무 선택 UI
 */
export function JobSelectionWidget({
  selectedJob,
  onSelectJob,
  isSubmitting = false,
  className,
  showScrollArea = false,
}: JobSelectionWidgetProps) {
  const jobCategories = getJobCategories();

  const jobSelectionContent = (
    <section>
      <div className="flex flex-col gap-[32px]">
        {jobCategories.map((category) => (
          <div key={category.id} className="flex flex-col gap-[12px]">
            {/* 카테고리 제목 */}
            <h4 className="text-[16px] leading-[28px] font-medium text-[#545454]">
              {category.name}
            </h4>
            {/* 직무 태그들 - flex-wrap으로 배치 */}
            <div className="flex flex-wrap gap-[10px]">
              {category.jobs.map((job) => {
                const isSelected = selectedJob === job;
                return (
                  <button
                    key={job}
                    type="button"
                    onClick={() => onSelectJob(job)}
                    disabled={isSubmitting}
                    className={cn(
                      "flex items-center gap-[4px] px-5 py-[6px] h-12 rounded-[36px]",
                      "text-[16px] leading-[32px] font-medium transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      isSelected
                        ? "bg-flin-purple-4 text-white border border-flin-purple-4"
                        : "bg-white text-black border border-[#c6c6c6] hover:border-flin-purple-4"
                    )}
                  >
                    <span
                      className={isSelected ? "font-semibold" : "font-normal"}
                    >
                      {job}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  if (showScrollArea) {
    return (
      <ScrollArea className={cn("max-h-[50vh] overflow-y-auto", className)}>
        {jobSelectionContent}
      </ScrollArea>
    );
  }

  return <div className={className}>{jobSelectionContent}</div>;
}
