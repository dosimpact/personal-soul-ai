/**
 * 마케팅 정보 수신 설정
 */
export interface MarketingPreferences {
  email_marketing: boolean;
  sms_marketing: boolean;
}

/**
 * 마케팅 설정 업데이트를 위한 타입
 */
export type MarketingUpdate = Partial<MarketingPreferences>;

/**
 * 마케팅 설정 초기값
 */
export const DEFAULT_MARKETING_PREFERENCES: MarketingPreferences = {
  email_marketing: false,
  sms_marketing: false,
};

/**
 * 마케팅 설정 유효성 검사 결과
 */
export interface MarketingValidationResult {
  isValid: boolean;
  errors: {
    email_marketing?: string;
    sms_marketing?: string;
  };
}
