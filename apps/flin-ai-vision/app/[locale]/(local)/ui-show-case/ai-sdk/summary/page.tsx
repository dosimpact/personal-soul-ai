"use client";

import { StreamSummary } from "@/containers/video-summary/stream-summary-alpha/stream-summary";

export default function Page() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-0 pt-0 md:p-4">
      <StreamSummary />
    </div>
  );
}
