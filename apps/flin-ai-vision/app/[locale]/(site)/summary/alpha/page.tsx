"use client";
import { StreamSummary } from "@/containers/video-summary/stream-summary-alpha/stream-summary";
import { useSearchParams } from "next/navigation";
import { extractVideoId } from "@/components/utils/youtube-url-parser";
import PureHeader from "@/components/layouts/PureHeader";

export default function Page() {
  const searchParams = useSearchParams();
  const videoUrl = searchParams.get("videoUrl");

  let videoId = "";

  // videoUrl이 있으면 URL에서 videoId 추출
  if (videoUrl) {
    const extractedVideoId = extractVideoId(videoUrl);
    if (extractedVideoId) {
      videoId = extractedVideoId;
    }
  }

  return (
    <div>
      <PureHeader />
      <div className="flex flex-1 flex-col gap-4 px-0 py-8 md:px-4 pt-[56px]">
        <StreamSummary videoId={videoId ?? ""} useTextStreamForArticle />
      </div>
    </div>
  );
}
