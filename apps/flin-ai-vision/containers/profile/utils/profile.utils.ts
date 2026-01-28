import type { ProfileDisplay } from "../types/profile.types";

/**
 * Supabase Profile을 UI용 ProfileDisplay로 변환
 */
export function transformProfileForDisplay(data: {
  profile: {
    id: string;
    avatar_url: string | null;
    full_name: string | null;
    username: string | null;
    job: string[] | null;
    interests: string[] | null;
    website: string | null;
    created_at: string | null;
    updated_at: string | null;
  };
  user: {
    email: string;
  };
}): ProfileDisplay {
  return {
    id: data.profile.id,
    avatarUrl: data.profile.avatar_url,
    fullName: data.profile.full_name,
    username: data.profile.username,
    job: Array.isArray(data.profile.job) ? (data.profile.job as string[]) : [],
    interests: Array.isArray(data.profile.interests)
      ? (data.profile.interests as string[])
      : [],
    website: data.profile.website,
    email: data.user.email,
    createdAt: data.profile.created_at,
    updatedAt: data.profile.updated_at,
  };
}

/**
 * Array<string>을 안전하게 처리
 */
export function safeArrayString(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string");
  }
  return [];
}

/**
 * 직무 표시용 텍스트 (첫 번째 요소만)
 */
export function getJobDisplayText(job: string[] | null): string {
  if (!job || job.length === 0) {
    return "직무를 선택해주세요";
  }
  return job[0];
}

/**
 * 관심사 표시용 텍스트 (최대 5개)
 */
export function getInterestsDisplayText(interests: string[] | null): string[] {
  if (!interests || interests.length === 0) {
    return [];
  }
  return interests.slice(0, 5);
}

/**
 * 프로필 완성도 계산
 */
export function calculateProfileCompletion(profile: ProfileDisplay): {
  percentage: number;
  missingFields: string[];
} {
  const fields = [
    { key: "avatarUrl", required: false },
    { key: "fullName", required: false },
    { key: "username", required: true },
    { key: "job", required: true },
    { key: "interests", required: true },
    { key: "website", required: false },
  ];

  const missingFields: string[] = [];
  let completedFields = 0;

  for (const field of fields) {
    const value = profile[field.key as keyof ProfileDisplay];
    const isCompleted =
      field.key === "job" || field.key === "interests"
        ? Array.isArray(value) && value.length > 0
        : Boolean(value);

    if (field.required && !isCompleted) {
      missingFields.push(field.key);
    } else if (isCompleted) {
      completedFields++;
    }
  }

  const percentage = Math.round((completedFields / fields.length) * 100);

  return { percentage, missingFields };
}

/**
 * 프로필 아바타 URL 생성 (기본 픽셀 패턴)
 */
export function getDefaultAvatarUrl(): string {
  // 컬러풀한 픽셀 패턴을 위한 기본값
  return "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRkZGRkZGIi8+CjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRkY1MDAiLz4KPHJlY3QgeD0iOCIgeT0iMCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iIzAwRkYwMCIvPgo8cmVjdCB4PSIxNiIgeT0iMCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iI0ZGMDBGRiIvPgo8cmVjdCB4PSIyNCIgeT0iMCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iIzAwMDBGRiIvPgo8cmVjdCB4PSIzMiIgeT0iMCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iI0ZGNzAwMCIvPgo8cmVjdCB4PSIwIiB5PSI4IiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjRkZGNTAwIi8+CjxyZWN0IHg9IjgiIHk9IjgiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMwMEZGMDAiLz4KPHJlY3QgeD0iMTYiIHk9IjgiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRjAwRkYiLz4KPHJlY3QgeD0iMjQiIHk9IjgiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMwMDAwRkYiLz4KPHJlY3QgeD0iMzIiIHk9IjgiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRjcwMDAiLz4KPHJlY3QgeD0iMCIgeT0iMTYiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRkY1MDAiLz4KPHJlY3QgeD0iOCIgeT0iMTYiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMwMEZGMDAiLz4KPHJlY3QgeD0iMTYiIHk9IjE2IiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjRkYwMEZGIi8+CjxyZWN0IHg9IjI0IiB5PSIxNiIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iIzAwMDBGRiIvPgo8cmVjdCB4PSIzMiIgeT0iMTYiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRjcwMDAiLz4KPHJlY3QgeD0iMCIgeT0iMjQiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRkY1MDAiLz4KPHJlY3QgeD0iOCIgeT0iMjQiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMwMEZGMDAiLz4KPHJlY3QgeD0iMTYiIHk9IjI0IiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjRkYwMEZGIi8+CjxyZWN0IHg9IjI0IiB5PSIyNCIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iIzAwMDBGRiIvPgo8cmVjdCB4PSIzMiIgeT0iMjQiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRjcwMDAiLz4KPHJlY3QgeD0iMCIgeT0iMzIiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRkY1MDAiLz4KPHJlY3QgeD0iOCIgeT0iMzIiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMwMEZGMDAiLz4KPHJlY3QgeD0iMTYiIHk9IjMyIiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjRkYwMEZGIi8+CjxyZWN0IHg9IjI0IiB5PSIzMiIgd2lkdGg9IjgiIGhlaWdodD0iOCIgZmlsbD0iIzAwMDBGRiIvPgo8cmVjdCB4PSIzMiIgeT0iMzIiIHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNGRjcwMDAiLz4KPC9zdmc+";
}
