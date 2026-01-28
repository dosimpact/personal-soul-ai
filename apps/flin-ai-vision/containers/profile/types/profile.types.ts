import type { Tables } from "@/lib/supabase/types/supabase.flin";

/**
 * 프로필 타입 - Supabase 테이블과 연동
 */
export type Profile = Tables<"profiles">;

/**
 * 프로필 업데이트를 위한 타입
 */
export type ProfileUpdate = Partial<
  Pick<
    Profile,
    "avatar_url" | "full_name" | "username" | "job" | "interests" | "website"
  >
>;

/**
 * 프로필 생성/초기화를 위한 타입
 */
export type ProfileCreate = Pick<Profile, "id"> & Partial<ProfileUpdate>;

/**
 * 프로필 표시용 타입 (UI에서 사용)
 */
export interface ProfileDisplay {
  id: string;
  avatarUrl?: string | null;
  fullName?: string | null;
  username?: string | null;
  job?: string[] | null; // Array<string>으로 저장
  interests?: string[] | null; // Array<string>으로 저장
  website?: string | null;
  email?: string; // auth.users에서 가져올 예정
  createdAt?: string | null;
  updatedAt?: string | null;
}

/**
 * 프로필 로딩 상태
 */
export interface ProfileLoadingState {
  isLoading: boolean;
  error: string | null;
}
