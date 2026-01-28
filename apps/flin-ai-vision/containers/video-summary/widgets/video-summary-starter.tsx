"use client";

import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { FlinLogo } from "@/components/icons/flin";
import { useAuthCheckModal } from "@/containers/auth/hooks/useAuthCheckModal";
import { toast } from "@/components/sonnar";
import {
  scriptAlertTypes,
  toastWithAlertType,
} from "@/lib/constants/toast-alert-type.constant";
import { useRouter } from "next/navigation";
import { extractVideoId } from "@/components/utils/youtube-url-parser";
import { upsertSummaryHistory } from "@/actions/flin-ai-supabase/summary-history.action";
import { collectAndSave } from "@/actions/flin-overmind/youtube-collector.action";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { sentryLogger } from "@/lib/logger/sentry-logger";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import { isTooLongVideo } from "@/lib/flin-overmind/utils.entity";

interface VideoFormData {
  videoLink: string;
}

export function VideoSummaryStarter() {
  const router = useRouter();
  const { openModalIfNotLoggedIn } = useAuthCheckModal();

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<VideoFormData>();

  const videoLink = watch("videoLink");

  const onSubmit = async (formData: VideoFormData) => {
    amplitudeLogger.logClick(AE.summary.start);

    if (isSubmitting) {
      toastWithAlertType("isSubmitting");
      return;
    }

    if (openModalIfNotLoggedIn().isNotLoggedIn) {
      return;
    }

    // 빈 입력 체크
    if (!formData.videoLink?.trim()) {
      toastWithAlertType("invalidInputEmpty");
      return;
    }

    // YouTube 링크 형식 체크
    const videoId = extractVideoId(formData.videoLink);
    if (!videoId) {
      toastWithAlertType("invalidYoutubeFormat");
      return;
    }

    try {
      // 캐시 체크
      const cachedData = queryClient.getQueryData<CollectAndSaveResponse>([
        "collect-and-save",
        videoId,
      ]);

      if (cachedData) {
        if (isTooLongVideo(cachedData)) {
          toastWithAlertType("tooLong");
          return;
        }
      }

      // 요약 중입니다. 잠시만 기다려주세요.
      toastWithAlertType("isSubmitting");

      // TODO 아래 과정 리팩토링 필요
      const scriptData = await queryClient.fetchQuery({
        queryKey: ["collect-and-save", videoId],
        queryFn: () => collectAndSave(videoId),
      });

      if (isTooLongVideo(scriptData)) {
        toastWithAlertType("tooLong");
        return;
      }

      if (!scriptData) {
        toast.warning(scriptAlertTypes.unsupportedVideo.message);
        return;
      }

      await upsertSummaryHistory({
        summaryHistory: {
          title: scriptData.title,
          video_id: videoId,
        },
      });

      queryClient.invalidateQueries({ queryKey: ["summary-history"] });

      // 비디오 최근 요약 추가
      router.push(`/summary/video/${videoId}`);
    } catch (error) {
      sentryLogger.error("비디오 요약 시작 중 오류 발생", error, {
        component: "VideoSummaryStarter",
        videoId,
        videoLink: formData.videoLink,
      });
      toast.error("비디오 요약 시작 중 오류가 발생했습니다.");
    }
  };

  const getInputBorderColor = () => {
    if (!videoLink?.trim()) {
      return "border-flin-purple-4";
    }
    const videoId = extractVideoId(videoLink);
    if (videoId) {
      return "border-flin-purple-4";
    }
    return "border-flin-purple-4";
  };

  return (
    <div className="bg-white flex flex-col items-center justify-center px-4 ">
      <div className="h-[32px] md:h-[64px]" />
      {/* 메인 타이틀 */}
      <h1 className="text-3xl md:text-5xl font-bold text-gray-900">
        <div className="scale-[0.67] md:scale-100">
          <FlinLogo size={40} />
        </div>
      </h1>

      {/* 서브타이틀 */}
      <p className="text-gray-700 mt-2 mb-4 md:mt-4 md:mb-8  text-[16px] md:text-[20px] text-center px-2 ">
        보고 싶은 영상을 직접 요약해 보세요
      </p>

      {/* 입력 폼 */}
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-2xl  ">
        <div className="relative">
          <input
            {...register("videoLink")}
            type="text"
            placeholder="유튜브 영상 링크를 입력하세요"
            className={cn(
              `w-full px-3 py-2.5 md:px-6 md:py-4 pr-12 md:pr-16 
              border-2 rounded-full text-sm md:text-lg placeholder-gray-400 shadow-lg
              focus:outline-none transition-colors `,
              getInputBorderColor()
            )}
          />
          <button
            // disabled={isSubmitting}
            type="submit"
            className="absolute right-1 md:right-2 top-1/2 transform -translate-y-1/2 duration-200
              bg-flin-purple-4 hover:bg-flin-purple-4 
            text-white p-2 md:p-3 rounded-full focus:outline-none 
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
