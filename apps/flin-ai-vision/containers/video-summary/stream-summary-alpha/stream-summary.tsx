"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { VideoIdForm } from "./inputs/video-url-input";
import TabNavigation from "./tabs/tab-navigation";
import type { PromptType } from "@/lib/flin-overmind/prompt.entity";
import {
  PromptTypeEnum,
  Summary3LineSchema,
  SummaryArticleSchema,
  SummaryQnASchema,
} from "@/lib/flin-overmind/prompt.entity";
import ArticleStreamSummary from "./summaries/article-stream-summary";
import ThreeLineStreamSummary from "./summaries/three-line-stream-summary";
import QnAStreamSummary from "./summaries/qna-stream-summary";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { z } from "zod";
import { isCollectedVideoScript } from "@/actions/flin-overmind/youtube-collector.action";
import { toast } from "@/components/sonnar";
import { AuthModalAutoOpen } from "@/containers/auth/components/modal/auth-modal-auto-open-old";
import { makeYouTubeUrl } from "@/components/utils/youtube-url-parser";

export const StreamSummary = ({
  videoId: initialVideoId,
  useTextStreamForArticle = false,
}: {
  videoId?: string;
  useTextStreamForArticle?: boolean;
}) => {
  const initialVideoSummaryStart = useRef(false);

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<PromptType>(
    PromptTypeEnum.summary3line
  );
  const [currentVideoId, setCurrentVideoId] = useState<string>(
    initialVideoId || ""
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [articleTextContent, setArticleTextContent] = useState<string>("");
  const [isArticleTextLoading, setIsArticleTextLoading] =
    useState<boolean>(false);

  const streamObject3line = useObject({
    id: "streamObject3line",
    api: "/api/yt-summary/video-stream",
    schema: z.array(Summary3LineSchema),
  });

  const streamObjectArticle = useObject({
    id: "streamObjectArticle",
    api: "/api/yt-summary/video-stream",
    schema: z.array(SummaryArticleSchema),
  });

  const streamObjectQnA = useObject({
    id: "streamObjectQnA",
    api: "/api/yt-summary/video-stream",
    schema: z.array(SummaryQnASchema),
  });

  const isAnyStreaming =
    streamObject3line.isLoading ||
    streamObjectArticle.isLoading ||
    streamObjectQnA.isLoading ||
    isArticleTextLoading;

  // URL 업데이트 함수
  const updateUrl = useCallback(
    (videoId: string) => {
      const params = new URLSearchParams(searchParams.toString());

      params.set("videoUrl", makeYouTubeUrl(videoId));

      const newUrl = `${window.location.pathname}?${params.toString()}`;

      // change url without rerendering
      if (window) window.history.replaceState({}, "", newUrl);
    },
    [searchParams]
  );

  const handleVideoSubmit = useCallback(
    async (newVideoId: string) => {
      if (isLoading) return;

      setCurrentVideoId(newVideoId);
      updateUrl(newVideoId);
      setIsLoading(true);

      streamObject3line.clear();
      streamObjectArticle.clear();
      streamObjectQnA.clear();
      setArticleTextContent("");

      try {
        // 스크립트 수집 여부 확인
        const isCollected = await isCollectedVideoScript(newVideoId);

        if (!isCollected) {
          toast.error("비디오 스크립트 수집 대기", {
            description: `비디오 스크립트가 아직 수집되지 않았습니다. 스크립트 수집이 완료될 때까지 잠시 기다려주세요. (비디오 ID: ${newVideoId})`,
            duration: 5000,
          });
          console.warn(`Video ${newVideoId} script is not collected yet.`);
          setIsLoading(false);
          return;
        }

        // 스크립트가 수집되었으면 요약 시작
        streamObject3line.submit({
          videoId: newVideoId,
          schemaType: PromptTypeEnum.summary3line,
        });

        streamObjectQnA.submit({
          videoId: newVideoId,
          schemaType: PromptTypeEnum.summaryQnA,
        });

        // 아티클 요약은 textStream 옵션에 따라 분기
        if (useTextStreamForArticle) {
          setIsArticleTextLoading(true);
          try {
            const response = await fetch("/api/yt-summary/video-text-stream", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                videoId: newVideoId,
                schemaType: PromptTypeEnum.summaryArticle,
                textStream: true,
              }),
            });

            if (!response.ok) {
              throw new Error("Failed to fetch article text stream");
            }

            const reader = response.body?.getReader();
            if (!reader) {
              throw new Error("No response body");
            }

            let content = "";
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              const chunk = new TextDecoder().decode(value);
              content += chunk;
              setArticleTextContent(content);
            }
          } catch (error) {
            console.error("Error fetching article text stream:", error);
            toast.error("아티클 요약 생성 실패", {
              description: "아티클 요약을 생성하는 중 오류가 발생했습니다.",
              duration: 5000,
            });
          } finally {
            setIsArticleTextLoading(false);
          }
        } else {
          streamObjectArticle.submit({
            videoId: newVideoId,
            schemaType: PromptTypeEnum.summaryArticle,
          });
        }
      } catch (error) {
        console.error("Error checking video script collection:", error);

        const errorMessage =
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.";

        toast.error("요약 생성 실패", {
          description: `요약 생성 중 오류가 발생했습니다: ${errorMessage}`,
          duration: 5000,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [
      streamObject3line,
      streamObjectArticle,
      streamObjectQnA,
      isLoading,
      updateUrl,
      useTextStreamForArticle,
    ]
  );

  const handleTabChange = (tab: string) => {
    // 탭 변경은 탭 네비게이션 컴포넌트에서 로깅됨
    setActiveTab(tab as PromptType);
  };

  // 초기 videoId가 있으면 자동으로 요약 시작
  useEffect(() => {
    if (initialVideoId && initialVideoSummaryStart.current === false) {
      initialVideoSummaryStart.current = true;
      setCurrentVideoId(initialVideoId);
      handleVideoSubmit(initialVideoId);
    }
  }, [initialVideoId, handleVideoSubmit]);

  return (
    <div>
      {/* 로그인 체크 모달 */}
      <AuthModalAutoOpen />

      {/* 1.video url input 컴포넌트  */}
      <VideoIdForm
        onSubmit={handleVideoSubmit}
        isLoading={isLoading || isAnyStreaming}
        initialVideoId={currentVideoId}
      />

      {/* 2. tab navigation 컴포넌트 */}
      <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      {/* 3. 각 탭에 맞는 요약 컴포넌트 */}
      {activeTab === PromptTypeEnum.summary3line && (
        <ThreeLineStreamSummary streamObject3line={streamObject3line} />
      )}
      {activeTab === PromptTypeEnum.summaryArticle && (
        <ArticleStreamSummary
          streamObjectArticle={streamObjectArticle}
          textContent={useTextStreamForArticle ? articleTextContent : undefined}
          isTextLoading={useTextStreamForArticle ? isArticleTextLoading : false}
        />
      )}
      {activeTab === PromptTypeEnum.summaryQnA && (
        <QnAStreamSummary streamObjectQnA={streamObjectQnA} />
      )}
    </div>
  );
};
