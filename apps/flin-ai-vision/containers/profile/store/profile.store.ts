import { create } from "zustand";
import type {
  ProfileDisplay,
  ProfileLoadingState,
} from "../types/profile.types";
import type { MarketingPreferences } from "../types/marketing.types";

/**
 * 프로필 전역 상태 타입
 */
interface ProfileState {
  // 프로필 데이터
  profile: ProfileDisplay | null;
  marketing: MarketingPreferences;

  // 로딩 상태
  loading: ProfileLoadingState;

  // 에러 상태
  error: string | null;
}

/**
 * 프로필 액션 타입
 */
interface ProfileActions {
  // 프로필 데이터 관리
  setProfile: (profile: ProfileDisplay | null) => void;
  updateProfile: (updates: Partial<ProfileDisplay>) => void;
  clearProfile: () => void;

  // 마케팅 설정 관리
  setMarketing: (marketing: MarketingPreferences) => void;
  updateMarketing: (updates: Partial<MarketingPreferences>) => void;

  // 로딩 상태 관리
  setLoading: (loading: Partial<ProfileLoadingState>) => void;
  clearLoading: () => void;

  // 에러 관리
  setError: (error: string | null) => void;
  clearError: () => void;

  // 전체 리셋
  reset: () => void;
}

/**
 * 초기 상태
 */
const initialState: ProfileState = {
  profile: null,
  marketing: {
    email_marketing: false,
    sms_marketing: false,
  },
  loading: {
    isLoading: false,
    error: null,
  },
  error: null,
};

/**
 * 프로필 스토어 생성
 */
export const useProfileStore = create<ProfileState & ProfileActions>(
  (set, get) => ({
    ...initialState,

    // 프로필 데이터 관리
    setProfile: (profile) => {
      set({ profile, error: null });
    },

    updateProfile: (updates) => {
      const currentProfile = get().profile;
      if (currentProfile) {
        set({
          profile: { ...currentProfile, ...updates },
          error: null,
        });
      }
    },

    clearProfile: () => {
      set({ profile: null, error: null });
    },

    // 마케팅 설정 관리
    setMarketing: (marketing) => {
      set({ marketing, error: null });
    },

    updateMarketing: (updates) => {
      const currentMarketing = get().marketing;
      set({
        marketing: { ...currentMarketing, ...updates },
        error: null,
      });
    },

    // 로딩 상태 관리
    setLoading: (loading) => {
      set((state) => ({
        loading: { ...state.loading, ...loading },
      }));
    },

    clearLoading: () => {
      set({ loading: { isLoading: false, error: null } });
    },

    // 에러 관리
    setError: (error) => {
      set({ error, loading: { isLoading: false, error: null } });
    },

    clearError: () => {
      set({ error: null });
    },

    // 전체 리셋
    reset: () => {
      set(initialState);
    },
  })
);

/**
 * 프로필 선택자 훅들
 */
export const useProfile = () => useProfileStore((state) => state.profile);
export const useMarketing = () => useProfileStore((state) => state.marketing);
export const useProfileLoading = () =>
  useProfileStore((state) => state.loading);
export const useProfileError = () => useProfileStore((state) => state.error);

/**
 * 프로필 액션 훅들
 */
export const useProfileActions = () =>
  useProfileStore((state) => ({
    setProfile: state.setProfile,
    updateProfile: state.updateProfile,
    clearProfile: state.clearProfile,
    setMarketing: state.setMarketing,
    updateMarketing: state.updateMarketing,
    setLoading: state.setLoading,
    clearLoading: state.clearLoading,
    setError: state.setError,
    clearError: state.clearError,
    reset: state.reset,
  }));

/**
 * 프로필 완성도 계산 훅
 */
export const useProfileCompletion = () => {
  const profile = useProfile();

  if (!profile) {
    return { percentage: 0, missingFields: [] };
  }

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
};
