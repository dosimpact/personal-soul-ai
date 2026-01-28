"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  getVote,
  upsertVote,
  updateFeedback,
  type UpsertVoteArgs,
  type UpdateFeedbackArgs,
} from "@/actions/flin-ai-supabase/vote.action";
import {
  VOTE_FEEDBACK_OPTIONS,
  type FeedbackValue,
} from "../vote-feedback.constant";
import { useAuthCheckModal } from "@/containers/auth/hooks/useAuthCheckModal";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";

interface SummaryVoteWidgetProps {
  videoId: string;
  summaryType: string;
  retrySlot?: React.ReactNode;
  copySlot?: React.ReactNode;
}

export function SummaryVoteWidget({
  videoId,
  summaryType,
  retrySlot,
  copySlot,
}: SummaryVoteWidgetProps) {
  const { authGuard } = useAuthCheckModal();

  const queryClient = useQueryClient();
  const [showFeedback, setShowFeedback] = useState(false);

  // 1. getVote 액션을 호출한다. react-query 를 사용한다.
  const { data: voteData } = useQuery({
    queryKey: ["vote", videoId, summaryType],
    queryFn: () => getVote({ videoId, summaryType }),
  });

  const currentVote = voteData?.[0];
  const currentVoteType = currentVote?.vote_type as "up" | "down" | undefined;
  const currentFeedbackUp = (currentVote?.feedback_up as string[]) || [];
  const currentFeedbackDown = (currentVote?.feedback_down as string[]) || [];

  // vote upsert mutation
  const voteMutation = useMutation({
    mutationFn: async (args: UpsertVoteArgs) => {
      return await upsertVote(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vote", videoId] });
    },
  });

  // feedback update mutation
  const feedbackMutation = useMutation({
    mutationFn: async (args: UpdateFeedbackArgs) => {
      return await updateFeedback(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vote", videoId] });
    },
  });

  // handle vote up and vote down
  const handleVote = async (voteType: "up" | "down") => {
    // 같은 투표 타입을 다시 누르면 삭제 (soft delete)
    if (currentVoteType === voteType) {
      await voteMutation.mutateAsync({
        id: currentVote?.id,
        video_id: videoId,
        summary_type: summaryType,
        vote_type: voteType,
        deleted_at: new Date().toISOString(),
      });
      setShowFeedback(false);
    } else {
      // 새로운 투표 또는 변경
      amplitudeLogger.logClick(AE.summary.vote, {
        selectOption: voteType,
      });
      await voteMutation.mutateAsync({
        id: currentVote?.id,
        video_id: videoId,
        summary_type: summaryType,
        vote_type: voteType,
      });
      setShowFeedback(true);
    }
  };

  // handle feedback toggle
  const handleFeedbackToggle = async (feedbackValue: FeedbackValue) => {
    if (!currentVote?.id || !currentVoteType) return;

    const isUpVote = currentVoteType === "up";
    const currentFeedback = isUpVote ? currentFeedbackUp : currentFeedbackDown;

    // toggle feedback in array
    const newFeedback = currentFeedback.includes(feedbackValue)
      ? currentFeedback.filter((f) => f !== feedbackValue)
      : [...currentFeedback, feedbackValue];

    // 피드백 내용을 누적해서 클릭 로그와 함께 전송
    if (isUpVote) {
      amplitudeLogger.logClick(AE.summary.survey_good, {
        selectOption: newFeedback,
      });
    } else {
      amplitudeLogger.logClick(AE.summary.survey_bad, {
        selectOption: newFeedback,
      });
    }

    await feedbackMutation.mutateAsync({
      id: currentVote.id,
      ...(isUpVote
        ? { feedback_up: newFeedback, feedback_down: [] }
        : { feedback_down: newFeedback, feedback_up: [] }),
    });
  };

  const feedbackOptions =
    currentVoteType === "up"
      ? VOTE_FEEDBACK_OPTIONS.summarysurvey_good
      : VOTE_FEEDBACK_OPTIONS.summarysurvey_bad;

  const currentFeedback =
    currentVoteType === "up" ? currentFeedbackUp : currentFeedbackDown;

  // 삭제된 vote는 제외
  const hasActiveVote = currentVote && !currentVote.deleted_at;

  return (
    <div className="space-y-3 rounded-lg">
      {/* Vote Up Icon, Vote Down Icon */}
      <section className="flex items-center gap-1 justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={authGuard(() => handleVote("up"))}
            disabled={voteMutation.isPending}
            className="px-1"
          >
            <ThumbsUp
              className={cn("h-4 w-4")}
              color={
                hasActiveVote && currentVoteType === "up" ? "#7333e0" : "#000"
              }
            />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={authGuard(() => handleVote("down"))}
            disabled={voteMutation.isPending}
            className="px-1"
          >
            <ThumbsDown
              className={cn("h-4 w-4")}
              color={
                hasActiveVote && currentVoteType === "down" ? "#7333e0" : "#000"
              }
            />
          </Button>
        </div>
        <div className="flex items-center gap-2 ">
          {copySlot}
          {retrySlot}
        </div>
      </section>

      {/* Vote 를 누르면 아래 구체적인 피드백이 노출된다. */}
      {hasActiveVote && (showFeedback || currentFeedback.length > 0) && (
        <div className="space-y-2 border rounded-lg py-2 px-[15px]">
          <div>
            <span className="text-sm font-bold">
              {currentVoteType === "up"
                ? "어떤 점이 마음에 들으셨나요?"
                : "어떤 점이 마음에 드시지 않았나요?"}
            </span>
            <span className="pl-2 text-[14px]">
              제공해주신 의견은 Flin AI를 더 유용하도록 개선하는데 도움이
              됩니다.
            </span>
          </div>

          {/* VOTE_FEEDBACK_OPTIONS의 목록이 노출된다. */}
          <div className="flex flex-wrap gap-2">
            {feedbackOptions.map((option) => (
              <Button
                key={option.value}
                size="sm"
                onClick={() => handleFeedbackToggle(option.value)}
                disabled={feedbackMutation.isPending}
                variant="outline"
                className={cn(
                  "text-xs",
                  currentFeedback.includes(option.value) &&
                    "bg-flin-purple-4 text-flin-white hover:bg-flin-purple-4 hover:text-flin-white"
                )}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
