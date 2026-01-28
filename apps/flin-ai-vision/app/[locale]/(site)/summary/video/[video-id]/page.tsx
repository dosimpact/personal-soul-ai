import { StreamSummary } from "@/containers/video-summary/stream-summary/stream-summary";
import { isValidYouTubeUrl } from "@/components/utils/youtube-url-parser";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{
    "video-id": string;
    locale: string;
  }>;
}

/**
 * SEO를 위한 메타데이터 생성
 */
// export async function generateMetadata({
//   params,
// }: PageProps): Promise<Metadata> {
//   const videoId = params["video-id"];

//   if (!videoId || !isValidYouTubeUrl(videoId)) {
//     return {
//       title: "비디오 요약",
//       description: "Flin AI 비디오 요약",
//     };
//   }

//   try {
//     // 요약 데이터 조회 (캐시된 데이터 우선)
//     const summaryResponse = await getSummaryDataByVideoId(videoId);

//     // 비디오 정보 조회
//     let videoInfo: YoutubeVideoInfo | undefined;
//     try {
//       videoInfo = await getYoutubeVideoInfo(videoId);
//     } catch (error) {
//       console.warn("비디오 정보 조회 실패:", error);
//     }

//     // 메타데이터 구성
//     const title =
//       videoInfo?.title_ko_kr ||
//       videoInfo?.title ||
//       (summaryResponse.success && summaryResponse.data?.[0]?.title) ||
//       "비디오 요약";

//     const description =
//       videoInfo?.description ||
//       (summaryResponse.success && summaryResponse.data?.[0]?.description) ||
//       `${title} - Flin AI로 요약한 YouTube 비디오`;

//     // 요약 데이터에서 첫 번째 요약 텍스트 추출 (summary3line 또는 summaryArticle)
//     const summaryText =
//       summaryResponse.success && summaryResponse.data
//         ? summaryResponse.data.find(
//             (item) =>
//               item.prompt_type === "summary3line" ||
//               item.prompt_type === "summaryArticle"
//           )?.summary
//         : null;

//     // 메타데이터 description 최적화 (160자 이내)
//     const baseDescription = description.substring(0, 100);
//     const finalDescription = summaryText
//       ? `${baseDescription}${baseDescription ? " - " : ""}${summaryText.substring(0, 60)}...`
//       : baseDescription || "Flin AI로 요약한 YouTube 비디오";

//     // 최종 description 길이 제한 (160자)
//     const truncatedDescription =
//       finalDescription.length > 160
//         ? `${finalDescription.substring(0, 157)}...`
//         : finalDescription;

//     return {
//       title: `${title} | Flin AI`,
//       description: truncatedDescription,
//       openGraph: {
//         title: `${title} | Flin AI`,
//         description: truncatedDescription,
//         type: "website",
//         url: `https://flin.ai/summary/video/${videoId}`,
//         siteName: "Flin AI",
//         images: [
//           {
//             url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
//             width: 1280,
//             height: 720,
//             alt: title,
//           },
//         ],
//       },
//       twitter: {
//         card: "summary_large_image",
//         title: `${title} | Flin AI`,
//         description: truncatedDescription,
//         images: [`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`],
//       },
//       alternates: {
//         canonical: `https://flin.ai/summary/video/${videoId}`,
//       },
//     };
//   } catch (error) {
//     console.error("메타데이터 생성 중 오류:", error);
//     return {
//       title: "비디오 요약 | Flin AI",
//       description: "Flin AI로 YouTube 비디오를 요약해보세요",
//     };
//   }
// }

export default async function Page(props: PageProps) {
  const params = await props.params;
  const videoId = params["video-id"];

  if (!videoId) {
    return notFound();
  }

  // check video id validation
  if (!isValidYouTubeUrl(videoId)) {
    return notFound();
  }

  return <StreamSummary videoId={videoId} />;
}
