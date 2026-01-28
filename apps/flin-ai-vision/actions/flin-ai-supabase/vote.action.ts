"use server";

import "server-only";
import { withLogger } from "@/lib/logger/server-side";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { verifyAuthentication } from "./auth.action";

// 기존 사용자의 vote & feedback 조회
export const getVote = withLogger(
  async ({
    videoId,
    summaryType,
  }: {
    videoId: string;
    summaryType: string;
  }) => {
    const supabase = await createSupabaseServerClient();

    const user = await verifyAuthentication();

    if (!user) {
      return null;
    }

    const { data } = await supabase
      .from("vote")
      .select("*")
      .eq("video_id", videoId)
      .eq("summary_type", summaryType)
      .eq("user_id", user.id)
      .is("deleted_at", null);

    return data;
  },
  "getVote"
);

// upsert vote

export type UpsertVoteArgs = {
  id?: string;
  video_id: string;
  summary_type: string;
  vote_type: "up" | "down";
  deleted_at?: string;
};

export const upsertVote = withLogger(async (args: UpsertVoteArgs) => {
  const supabase = await createSupabaseServerClient();

  const user = await verifyAuthentication();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("vote")
    .upsert({
      id: args.id,
      user_id: user.id,
      video_id: args.video_id,
      summary_type: args.summary_type,
      vote_type: args.vote_type,
      deleted_at: args.deleted_at ? args.deleted_at : null,
      // feedback 초기화
      feedback_down: [],
      feedback_up: [],
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}, "upsertVote");

export type UpdateFeedbackArgs = {
  id: string;
  feedback_down?: string[] | null;
  feedback_up?: string[] | null;
};

// feedback 부분만 update 해주는 함수
export const updateFeedback = withLogger(async (args: UpdateFeedbackArgs) => {
  const supabase = await createSupabaseServerClient();

  const user = await verifyAuthentication();

  if (!user) {
    return null;
  }

  const updateData: {
    feedback_down?: string[] | null;
    feedback_up?: string[] | null;
  } = {};

  if (args.feedback_up !== undefined) {
    updateData.feedback_up = args.feedback_up;
  }

  if (args.feedback_down !== undefined) {
    updateData.feedback_down = args.feedback_down;
  }

  const { data, error } = await supabase
    .from("vote")
    .update(updateData)
    .eq("id", args.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}, "updateFeedback");
