"use server";

import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { verifyAuthentication } from "./auth.action";
import { getCurationById } from "./curation.action";
import { withLogger } from "@/lib/logger/server-side";
import type {
  TablesInsert,
  TablesUpdate,
} from "@/lib/supabase/types/supabase.flin";

// 큐레이션 스누즈 생성
// - 사용자가 특정 큐레이션을 snooze할 때 호출
// - 해당 시점의 큐레이션 스냅샷을 저장
export const createCurationSnooze = withLogger(async (curationId: string) => {
  const supabase = await createSupabaseServerClient();

  // 사용자 인증 확인
  const user = await verifyAuthentication({
    throwErrorWhenUnauthenticated: true,
  });

  // throwErrorWhenUnauthenticated: true일 때는 user가 null이 될 수 없음
  if (!user) {
    throw new Error("User not authenticated");
  }

  // 큐레이션 데이터 조회 (스냅샷용)
  const curation = await getCurationById(curationId);

  if (!curation) {
    throw new Error(`Curation not found: ${curationId}`);
  }

  // 큐레이션 스냅샷 생성 (전체 큐레이션 데이터를 JSONB로 저장)
  const curationSnapshot = {
    id: curation.id,
    title: curation.title,
    subtitle: curation.subtitle,
    active: curation.active,
    priority: curation.priority,
    video_ids: curation.video_ids,
    start_date: curation.start_date,
    end_date: curation.end_date,
    created_at: curation.created_at,
    updated_at: curation.updated_at,
    version: curation.version,
  };

  // curation_snooze 테이블에 insert
  const insertData: TablesInsert<"curation_snooze"> = {
    user_id: user.id,
    curation_id: curationId,
    curation_snapshot: curationSnapshot,
  };

  const { data } = await supabase
    .from("curation_snooze")
    .insert(insertData)
    .select()
    .single()
    .throwOnError();

  return data;
}, "createCurationSnooze");

// 사용자별 큐레이션 스누즈 조회
export const getCurationSnoozeByUserIdAndCurationId = withLogger(
  async (curationId: string) => {
    const supabase = await createSupabaseServerClient();

    // 사용자 인증 확인
    const user = await verifyAuthentication({
      throwErrorWhenUnauthenticated: true,
    });

    if (!user) {
      throw new Error("User not authenticated");
    }

    // 기존 스누즈 조회
    const { data } = await supabase
      .from("curation_snooze")
      .select("*")
      .eq("user_id", user.id)
      .eq("curation_id", curationId)
      .is("deleted_at", null)
      .maybeSingle();

    return data;
  },
  "getCurationSnoozeByUserIdAndCurationId"
);

// 큐레이션 스누즈 생성 또는 업데이트
// - 기존 스누즈가 있으면 업데이트, 없으면 생성
export const upsertCurationSnooze = withLogger(async (curationId: string) => {
  const supabase = await createSupabaseServerClient();

  // 사용자 인증 확인
  const user = await verifyAuthentication({
    throwErrorWhenUnauthenticated: true,
  });

  if (!user) {
    throw new Error("User not authenticated");
  }

  // 기존 스누즈 조회
  const existingSnooze =
    await getCurationSnoozeByUserIdAndCurationId(curationId);

  // 큐레이션 데이터 조회 (스냅샷용)
  const curation = await getCurationById(curationId);

  if (!curation) {
    throw new Error(`Curation not found: ${curationId}`);
  }

  // 큐레이션 스냅샷 생성 (전체 큐레이션 데이터를 JSONB로 저장)
  const curationSnapshot = {
    id: curation.id,
    title: curation.title,
    subtitle: curation.subtitle,
    active: curation.active,
    priority: curation.priority,
    video_ids: curation.video_ids,
    start_date: curation.start_date,
    end_date: curation.end_date,
    created_at: curation.created_at,
    updated_at: curation.updated_at,
    version: curation.version,
  };

  if (existingSnooze) {
    // 기존 스누즈가 있으면 업데이트
    const updateData: TablesUpdate<"curation_snooze"> = {
      curation_snapshot: curationSnapshot,
      updated_at: new Date().toISOString(),
    };

    const { data } = await supabase
      .from("curation_snooze")
      .update(updateData)
      .eq("id", existingSnooze.id)
      .select()
      .single()
      .throwOnError();

    return data;
  }

  // 기존 스누즈가 없으면 생성
  const insertData: TablesInsert<"curation_snooze"> = {
    user_id: user.id,
    curation_id: curationId,
    curation_snapshot: curationSnapshot,
  };

  const { data } = await supabase
    .from("curation_snooze")
    .insert(insertData)
    .select()
    .single()
    .throwOnError();

  return data;
}, "upsertCurationSnooze");
