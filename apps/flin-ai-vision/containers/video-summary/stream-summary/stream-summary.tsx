"use client";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import TabNavigation from "./tabs/tab-navigation";
import type { PromptType } from "@/lib/flin-overmind/prompt.entity";
import { PromptTypeEnum } from "@/lib/flin-overmind/prompt.entity";
import ArticleStreamSummary from "./summaries/article-stream-summary";
import ThreeLineStreamSummary from "./summaries/three-line-stream-summary";
import QnAStreamSummary from "./summaries/qna-stream-summary";
import { useCompletion } from "@ai-sdk/react";
import {
  collectAndSave,
  isCollectedVideoScript,
} from "@/actions/flin-overmind/youtube-collector.action";
import { getYoutubeVideoInfo } from "@/actions/flin-overmind/youtube-collector-v2.action";
import { toast } from "@/components/sonnar";
import { VideoTitle } from "./elements/video-title";
import SummaryTitle from "./elements/summary-title";
import { VideoSummaryResizeableLayout } from "../video-summary-resizeable.layout";
import { useAuthModalAutoOpenEffect } from "@/containers/modals/hooks/useAuthCheckModal";
import type { CollectAndSaveResponse } from "@/lib/flin-overmind/collector.entity";
import { useQueryClient } from "@tanstack/react-query";
import {
  getSummaryDataByVideoId,
  type SummaryData,
} from "@/actions/flin-overmind";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import {
  videoScriptTagSchema,
  type VideoScriptTagResult,
} from "@/app/api/yt-summary/video-tag-object-stream/schema";
import { pipe, filter, indexBy } from "remeda";
import { sleep } from "@/components/utils";
import { sentryLogger } from "@/lib/logger/sentry-logger";
import { useYoutubePlayer } from "../youtube-player";
import { upsertSummaryHistory } from "@/actions/flin-ai-supabase/summary-history.action";
import { toastWithAlertType } from "@/lib/constants/toast-alert-type.constant";
import { isTooLongVideo } from "@/lib/flin-overmind/utils.entity";
import { getVideoTitle } from "@/components/utils/youtube";

// 텍스트 요약 타입 목록
const textSummaryTypes: PromptType[] = [
  PromptTypeEnum.summary3line,
  PromptTypeEnum.summaryArticle,
  PromptTypeEnum.summaryQnA,
];

const availablePromptTypes = Object.values(PromptTypeEnum);

export const StreamSummary = ({
  videoId: initialVideoId,
}: {
  videoId: string;
}) => {
  const queryClient = useQueryClient();

  const [isScriptCollecting, setIsScriptCollecting] = useState<boolean>(true);
  const [collectedScript, setCollectedScript] =
    useState<CollectAndSaveResponse>({});
  const [videoTitle, setVideoTitle] = useState<string>("");

  const initialVideoSummaryStart = useRef(false);

  const [activeTab, setActiveTab] = useState<PromptType>(
    PromptTypeEnum.summary3line
  );
  const [currentVideoId, setCurrentVideoId] = useState<string>(initialVideoId);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cachedVideoTagObject, setCachedVideoTagObject] =
    useState<VideoScriptTagResult | null>(null);

  // 요약 타입별 completion 훅 관리
  const completion3Line = useCompletion({
    id: "completion3Line",
    api: "/api/yt-summary/video-text-stream",
  });

  const completionArticle = useCompletion({
    id: "completionArticle",
    api: "/api/yt-summary/video-text-stream",
  });

  const completionQnA = useCompletion({
    id: "completionQnA",
    api: "/api/yt-summary/video-text-stream",
  });

  // completion들을 맵으로 관리하여 중복 코드 제거
  const completionMap = useMemo(
    () => ({
      [PromptTypeEnum.summary3line]: completion3Line,
      [PromptTypeEnum.summaryArticle]: completionArticle,
      [PromptTypeEnum.summaryQnA]: completionQnA,
    }),
    [completion3Line, completionArticle, completionQnA]
  );

  // 비디오 태그 분류 (Object Streaming)
  const { object: videoTagObject, submit: submitVideoTagObject } = useObject({
    api: "/api/yt-summary/video-tag-object-stream",
    schema: videoScriptTagSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("✅ 비디오 태그 분류 완료:", finalObject);
      sentryLogger.info("비디오 태그 분류 완료", {
        component: "StreamSummary",
        videoId: currentVideoId,
        tags: finalObject?.selectedTags?.map((tag) => tag.tag) || [],
      });
    },
  });

  // 요약 생성 헬퍼 함수
  const generateSummary = useCallback(
    (
      promptType:
        | typeof PromptTypeEnum.summary3line
        | typeof PromptTypeEnum.summaryArticle
        | typeof PromptTypeEnum.summaryQnA,
      videoId: string
    ) => {
      sentryLogger.info("요약 생성 시작", {
        component: "StreamSummary",
        videoId,
        promptType,
      });
      const completion = completionMap[promptType];
      completion.complete("start", {
        body: {
          videoId,
          schemaType: promptType,
        },
      });
    },
    [completionMap]
  );

  // 요약 재생성 핸들러 (향후 사용 예정)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleReSummary = async (targetPromptType: PromptType) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      sentryLogger.info("요약 재생성 시작", {
        component: "StreamSummary",
        videoId: currentVideoId,
        targetPromptType,
      });

      // 스크립트 수집 여부 확인
      const isCollected = await isCollectedVideoScript(currentVideoId);

      if (!isCollected) {
        toast.error("비디오 스크립트 수집 대기", {
          description: `비디오 스크립트가 아직 수집되지 않았습니다. 스크립트 수집이 완료될 때까지 잠시 기다려주세요. (비디오 ID: ${currentVideoId})`,
          duration: 5000,
        });
        console.warn(`Video ${currentVideoId} script is not collected yet.`);
        setIsLoading(false);
        return;
      }

      // 텍스트 요약 타입인 경우에만 처리
      if (
        targetPromptType === PromptTypeEnum.summary3line ||
        targetPromptType === PromptTypeEnum.summaryArticle ||
        targetPromptType === PromptTypeEnum.summaryQnA
      ) {
        const targetCompletion = completionMap[targetPromptType];
        // completion 초기화
        targetCompletion.setCompletion("");
        // 요약 생성 요청
        generateSummary(
          targetPromptType as
            | typeof PromptTypeEnum.summary3line
            | typeof PromptTypeEnum.summaryArticle
            | typeof PromptTypeEnum.summaryQnA,
          currentVideoId
        );
      }
    } catch (error) {
      console.error("Error checking video script collection:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "알 수 없는 오류가 발생했습니다.";

      sentryLogger.error("요약 재생성 중 오류 발생", error, {
        component: "StreamSummary",
        videoId: currentVideoId,
        targetPromptType,
      });

      toast.error("요약 생성 실패", {
        description: `요약 생성 중 오류가 발생했습니다: ${errorMessage}`,
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (tab: string) => {
    // 탭 변경은 탭 네비게이션 컴포넌트에서 로깅됨
    setActiveTab(tab as PromptType);
  };

  useEffect(() => {
    if (initialVideoId && initialVideoSummaryStart.current === false) {
      initialVideoSummaryStart.current = true;
      setCurrentVideoId(initialVideoId);

      // Script 수집
      const fetchCollectAndSave = async () => {
        try {
          const scriptData = await queryClient
            .fetchQuery({
              queryKey: ["collect-and-save", initialVideoId],
              queryFn: () => collectAndSave(initialVideoId),
              retry: false,
            })
            .catch((error) => {
              console.error("Error fetching collect and save:", error);
              sentryLogger.error("비디오 스크립트 수집 실패", error, {
                component: "StreamSummary",
                videoId: initialVideoId,
              });
              throw error;
            });

          setCollectedScript(scriptData);

          // title_ko_kr을 가져오기 위해 비디오 정보 조회
          try {
            const videoInfo = await getYoutubeVideoInfo(initialVideoId);
            setVideoTitle(
              getVideoTitle(videoInfo.title, videoInfo.title_ko_kr || "")
            );
          } catch (error) {
            // 비디오 정보 조회 실패 시 원본 title 사용
            console.warn("비디오 정보 조회 실패:", error);
          }

          setIsScriptCollecting(false);

          return scriptData;
        } catch (error) {
          sentryLogger.error("비디오 스크립트 수집 중 예외 발생", error, {
            component: "StreamSummary",
            videoId: initialVideoId,
          });
          setIsScriptCollecting(false);
          throw error;
        }
      };

      // 요약 데이터 캐시 호출
      const fetchSummaryDataCached = async () => {
        try {
          const summaryResponse = await queryClient
            .fetchQuery({
              queryKey: ["summary-data-cached", initialVideoId],
              queryFn: () => getSummaryDataByVideoId(initialVideoId),
            })
            .catch((error) => {
              console.error("Error fetching summary data cached:", error);
              sentryLogger.error("요약 데이터 캐시 조회 실패", error, {
                component: "StreamSummary",
                videoId: initialVideoId,
              });
              throw error;
            });

          return summaryResponse;
        } catch (error) {
          sentryLogger.error("요약 데이터 캐시 조회 중 예외 발생", error, {
            component: "StreamSummary",
            videoId: initialVideoId,
          });
          throw error;
        }
      };

      // 모든 요약 생성 요청
      const requestAllSummaries = async () => {
        toastWithAlertType("isSummaryProcessing");

        generateSummary(textSummaryTypes[0], initialVideoId);

        await sleep(100);
        generateSummary(textSummaryTypes[1], initialVideoId);

        await sleep(100);
        generateSummary(textSummaryTypes[2], initialVideoId);

        await sleep(100);
        submitVideoTagObject({
          videoId: initialVideoId,
        });

        return;
      };

      // 실패한 요약 생성 요청
      const requestUnsuccessfulSummaries = async (
        reducedSummary: Record<string, SummaryData>
      ) => {
        // 텍스트 요약 타입별로 캐시 확인 후 처리
        for (const promptType of textSummaryTypes) {
          const completion = completionMap[promptType];
          const cachedSummary = reducedSummary[promptType]?.summary;

          if (cachedSummary) {
            // 캐시된 요약이 있으면 설정
            completion.setCompletion(cachedSummary);
          } else {
            // 캐시가 없으면 요약 생성 요청
            generateSummary(promptType, initialVideoId);
            await sleep(100);
          }
        }

        // 비디오 태그 분류 처리
        if (reducedSummary[PromptTypeEnum.summaryVideoTagCategories]) {
          try {
            const parsedObject = JSON.parse(
              reducedSummary[PromptTypeEnum.summaryVideoTagCategories].summary
            ) as VideoScriptTagResult;

            videoScriptTagSchema.parse(parsedObject);
            setCachedVideoTagObject(parsedObject);
          } catch (error) {
            console.error("Error parsing video tag object:", error);
            sentryLogger.error("비디오 태그 파싱 실패 - 재시도", error, {
              component: "StreamSummary",
              videoId: initialVideoId,
            });
            // 파싱 실패 시 재시도
            submitVideoTagObject({
              videoId: initialVideoId,
            });
          }
        } else {
          submitVideoTagObject({
            videoId: initialVideoId,
          });
        }
      };

      const bootstrap = async () => {
        try {
          // 스크립트 수집
          const scriptData = await fetchCollectAndSave();

          if (isTooLongVideo(scriptData)) {
            toastWithAlertType("tooLong");
            return;
          }

          // 요약 데이터 캐시를 호출해본다.
          const summaryResponse = await fetchSummaryDataCached();

          if (!summaryResponse.success) {
            await requestAllSummaries();
          } else if (summaryResponse.data) {
            const reducedSummary = pipe(
              summaryResponse.data,
              filter((item) =>
                availablePromptTypes.includes(item.prompt_type as PromptType)
              ),
              indexBy((item) => item.prompt_type)
            );

            requestUnsuccessfulSummaries(reducedSummary);
          }

          await upsertSummaryHistory({
            summaryHistory: {
              title: scriptData?.title || "",
              video_id: initialVideoId,
            },
          });
          queryClient.invalidateQueries({ queryKey: ["summary-history"] });
        } catch (error) {
          sentryLogger.error("StreamSummary 부트스트랩 중 오류 발생", error, {
            component: "StreamSummary",
            videoId: initialVideoId,
          });
          throw error;
        }
      };

      bootstrap().catch((error) => {
        console.error("Error bootstrapping stream summary:", error);
        sentryLogger.error("StreamSummary 부트스트랩 실패", error, {
          component: "StreamSummary",
          videoId: initialVideoId,
        });
        throw error;
      });
    }
  }, [
    initialVideoId,
    queryClient,
    generateSummary,
    completionMap,
    submitVideoTagObject,
  ]);

  // 로그인 체크 모달 자동 열기 효과
  useAuthModalAutoOpenEffect();

  const tags: string[] = cachedVideoTagObject
    ? cachedVideoTagObject.selectedTags.flatMap((tag) => tag.tag)
    : (videoTagObject?.selectedTags?.flatMap(
        (tag) => tag?.tag || []
      ) as string[]) || [];

  const finalTitle = videoTitle;

  return (
    <VideoSummaryResizeableLayout
      leftSlot={
        <section className="flex flex-col h-full">
          {/*  타이틀 부분 */}
          <VideoTitle
            className="flex-shrink-0"
            isLoading={isScriptCollecting}
            videoId={currentVideoId}
          >
            {finalTitle}
          </VideoTitle>

          <div
            className=" 
          flex-1 overflow-hidden"
          >
            <div className="h-full w-full overflow-y-auto scrollbar-hide px-[16px] md:px-[80px]">
              {/* sticky UI 때문에 필요한 높이 조정 */}
              <div className="h-[20px] md:h-[60px]" />
              <SummaryTitle
                isLoading={isScriptCollecting}
                title={finalTitle}
                tags={tags}
                author={collectedScript?.channel ?? ""}
                channelUrl={collectedScript?.channel_url ?? ""}
                subscriberCount={collectedScript?.channel_follower_count || 0}
                viewCount={collectedScript?.view_count || 0}
                uploadDate={collectedScript?.upload_date || ""}
              />
              {/* 2. tab navigation 컴포넌트 */}
              <TabNavigation
                activeTab={activeTab}
                onTabChange={handleTabChange}
              />
              {/* 3. 각 탭에 맞는 요약 컴포넌트 */}
              {activeTab === PromptTypeEnum.summary3line && (
                <ThreeLineStreamSummary
                  markdownText={completion3Line.completion || ""}
                  isLoading={completion3Line.isLoading}
                  videoId={currentVideoId}
                  onReSummary={() =>
                    handleReSummary(PromptTypeEnum.summary3line)
                  }
                />
              )}
              {activeTab === PromptTypeEnum.summaryArticle && (
                <ArticleStreamSummary
                  textContent={completionArticle.completion || ""}
                  isLoading={completionArticle.isLoading}
                  videoId={currentVideoId}
                  onReSummary={() =>
                    handleReSummary(PromptTypeEnum.summaryArticle)
                  }
                />
              )}
              {activeTab === PromptTypeEnum.summaryQnA && (
                <QnAStreamSummary
                  markdownText={completionQnA.completion || ""}
                  isLoading={completionQnA.isLoading}
                  videoId={currentVideoId}
                  onReSummary={() => handleReSummary(PromptTypeEnum.summaryQnA)}
                />
              )}
            </div>
          </div>
        </section>
      }
      rightSlot={<VideoPlaySection videoId={currentVideoId} />}
    />
  );
};

// Youtube Vidoe Player 컴포넌트
export function VideoPlaySection({ videoId }: { videoId: string }) {
  const { player } = useYoutubePlayer({
    videoId: videoId,
  });

  return (
    <section className="w-full h-full">
      <div className="w-full h-full relative ">
        <div className="absolute inset-0 w-full h-full">{player}</div>
      </div>
    </section>
  );
}
