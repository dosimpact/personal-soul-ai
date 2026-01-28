"use server";

import "server-only";
import { withLogger } from "@/lib/logger/server-side";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { getRangeFromPagination } from "@/lib/supabase/utils/pagination";
import { verifyAuthentication } from "./auth.action";

// summary history pagination query
// - pagination query
// NOTE: 이 함수는 라우터 핸들러로 이동되었습니다. (app/api/summary-history/route.ts)
// 기존 코드와의 호환성을 위해 유지되지만, 새로운 코드에서는 API 라우터를 사용하세요.
export const getSummaryHistoryPagination = withLogger(
  async ({ page, pageSize }: { page: number; pageSize: number }) => {
    const supabase = await createSupabaseServerClient();

    const { from, to } = getRangeFromPagination({ page, pageSize });

    const { data, count } = await supabase
      .from("summary_history")
      .select("*", { count: "exact" })
      .order("updated_at", { ascending: false })
      .range(from, to);

    return {
      data: data ?? [],
      pagination: {
        page,
        pageSize,
        totalCount: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / pageSize),
      },
    };
  },
  "getSummaryHistoryPagination"
);

// summary history upsert action
// - 생성 : youtube 요약 히스토리를 추가합니다.
// - 업데이트 : youtube 요약 히스토리가 있는 경우, 최신 날짜로만 업데이트 합니다.
export const upsertSummaryHistory = withLogger(
  async ({
    summaryHistory,
  }: {
    summaryHistory: { video_id: string; title: string };
  }) => {
    const supabase = await createSupabaseServerClient();

    const user = await verifyAuthentication();

    if (!user) {
      return null;
    }

    const { data: existingSummaryHistory } = await supabase
      .from("summary_history")
      .select("*")
      .eq("user_id", user.id)
      .eq("video_id", summaryHistory.video_id)
      .maybeSingle();

    // 기존 히스토리가 존재하면 기존 id로 업데이트 아니라면 새로 생성
    const { data } = await supabase
      .from("summary_history")
      .upsert({
        id: existingSummaryHistory?.id,
        user_id: user.id,
        title: summaryHistory.title,
        video_id: summaryHistory.video_id,
        video_summary_id: [],
        updated_at: new Date().toISOString(),
      })
      .select()
      .throwOnError();

    return data;
  },
  "upsertSummaryHistory"
);

// throwOnError 예외 케이스
// - 1.데이터 베이스 자체의 제약 조건 위반한 경우
// - 2.RLS 정책 위반한 경우 (With check Expression)
// - 3.네트워크 연결 문제, 잘못된 쿼리 문제
