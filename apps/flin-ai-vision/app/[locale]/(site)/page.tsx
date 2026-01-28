import { VideoSummaryStarter } from "@/containers/video-summary/widgets/video-summary-starter";
import { CurationListFetcher } from "@/containers/curations/widgets/curation-list-fetcher";
import { Suspense } from "react";

export default async function Home() {
  return (
    <>
      <VideoSummaryStarter />
      <div className="h-[32px] md:h-[64px]" />
      <Suspense>
        <CurationListFetcher />
      </Suspense>
      <div className="h-[32px] md:h-[64px]" />
    </>
  );
}
