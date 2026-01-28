"use server";

import "server-only";
import { createSupabaseAdminServerClient } from "@/lib/supabase/admin-client";
import type {
  CurationEntityInsert,
  CurationEntityUpdate,
} from "@/lib/supabase/types/entity";
import { withLogger } from "@/lib/logger/server-side";

const DEFAULT_LIMIT = 5_000;

// curation 전체 조회 (deleted_at이 null인 것만)
export const getAllCuration = withLogger(async () => {
  const supabase = await createSupabaseAdminServerClient();
  const { data } = await supabase
    .from("curation")
    .select("*")
    .is("deleted_at", null)
    .order("priority", { ascending: true })
    .limit(DEFAULT_LIMIT);

  return data;
}, "getAllCuration");

// active 상태인 큐레이션 조회 (날짜 필터링 포함)
export const getActiveCurations = withLogger(async () => {
  const supabase = createSupabaseAdminServerClient();
  const now = new Date().toISOString();

  // 날짜 필터링 로직:
  // 1. start_date가 null이면 시작 제한 없음 (항상 포함)
  //    start_date가 있으면 현재 날짜가 start_date 이후여야 함 (now >= start_date)
  // 2. end_date가 null이면 종료 제한 없음 (항상 포함)
  //    end_date가 있으면 현재 날짜가 end_date 이전이어야 함 (now <= end_date)
  // 두 조건을 모두 만족해야 함 (AND 조건)

  // Supabase 쿼리: active=true이고 deleted_at이 null인 큐레이션만 조회
  // 날짜 필터링은 클라이언트 측에서 처리 (Supabase의 .or() 연속 호출 동작이 불명확함)
  const { data } = await supabase
    .from("curation")
    .select("*")
    .eq("active", true)
    .is("deleted_at", null)
    .order("priority", { ascending: true })
    .limit(DEFAULT_LIMIT);

  console.log(">>getActiveCurations data ", data);

  // 클라이언트 측에서 날짜 필터링 수행
  const filteredData = data?.filter((curation) => {
    const nowDate = new Date(now);
    const startDate = curation.start_date
      ? new Date(curation.start_date)
      : null;
    const endDate = curation.end_date ? new Date(curation.end_date) : null;

    // start_date가 있고 현재 날짜가 start_date 이전이면 제외
    if (startDate && nowDate < startDate) {
      return false;
    }

    // end_date가 있고 현재 날짜가 end_date 이후이면 제외
    if (endDate && nowDate > endDate) {
      return false;
    }

    return true;
  });

  return filteredData || [];
}, "getActiveCurations");

// curation 단일 조회
export const getCurationById = withLogger(async (id: string) => {
  const supabase = await createSupabaseAdminServerClient();
  const { data } = await supabase
    .from("curation")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}, "getCurationById");

// curation 생성
export const createCuration = withLogger(
  async (curation: CurationEntityInsert) => {
    const supabase = await createSupabaseAdminServerClient();
    const { data } = await supabase
      .from("curation")
      .insert(curation)
      .select()
      .single();

    return data;
  },
  "createCuration"
);

// curation 수정 by id
export const updateCurationById = withLogger(
  async (id: string, curation: CurationEntityUpdate) => {
    const supabase = await createSupabaseAdminServerClient();
    const { data } = await supabase
      .from("curation")
      .update(curation)
      .eq("id", id)
      .select()
      .single();

    return data;
  },
  "updateCurationById"
);

// curation soft delete by id
export const deleteCurationById = withLogger(async (id: string) => {
  const supabase = await createSupabaseAdminServerClient();

  const { data } = await supabase
    .from("curation")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  return data;
}, "deleteCurationById");
