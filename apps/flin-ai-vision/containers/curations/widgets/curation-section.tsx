"use client";

import { CurationList } from "../elements/curation-list";
import type { CurationVideo } from "../elements/curation-list";

interface CurationData {
  id: string;
  title: string;
  subtitle: string;
  videos: CurationVideo[];
}

interface CurationSectionProps {
  curations: CurationData[];
  onQuickSummary?: (videoId: string) => void;
  onSummarizeNow?: (videoId: string) => void;
  onNotInterested?: (curationId: string) => void;
}

export function CurationSection({
  curations,
  onQuickSummary,
  onSummarizeNow,
  onNotInterested,
}: CurationSectionProps) {
  return (
    <div className="w-full px-4 py-8">
      {curations.map((curation, index) => (
        <div
          key={curation.id}
          className={`w-full max-w-[1020px] mx-auto ${index > 0 ? "mt-16" : ""}`}
        >
          <CurationList
            topicId={curation.id}
            title={curation.title}
            subtitle={curation.subtitle}
            videos={curation.videos}
            onQuickSummary={onQuickSummary}
            onSummarizeNow={onSummarizeNow}
            onNotInterested={() => onNotInterested?.(curation.id)}
          />
        </div>
      ))}
    </div>
  );
}
