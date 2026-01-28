-- =============================================
-- 프로필 확장 테이블 - 기존 테이블에 필드 추가
-- =============================================
-- 설명: 기존 profiles 테이블에 사용자 정보 필드 추가
-- =============================================

-- 기존 테이블에 필드 추가 (이미 존재하는 경우 무시)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS job TEXT,
ADD COLUMN IF NOT EXISTS interests JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS inflow_channels JSONB DEFAULT '[]'::jsonb;

-- =============================================
-- 인덱스
-- =============================================

-- interests JSONB 검색 최적화 (GIN 인덱스)
CREATE INDEX IF NOT EXISTS idx_profiles_interests 
  ON public.profiles USING GIN (interests);

-- inflow_channels JSONB 검색 최적화 (GIN 인덱스)
CREATE INDEX IF NOT EXISTS idx_profiles_inflow_channels 
  ON public.profiles USING GIN (inflow_channels);

-- job 필드 검색 최적화
CREATE INDEX IF NOT EXISTS idx_profiles_job 
  ON public.profiles (job)
  WHERE job IS NOT NULL;

-- 기존 테이블에 is_admin 필드가 있는 경우에만 인덱스 생성
-- CREATE INDEX IF NOT EXISTS idx_profiles_is_admin 
--   ON public.profiles (is_admin)
--   WHERE is_admin = true;

-- =============================================
-- 트리거: updated_at 자동 갱신 (기존 함수가 있는 경우에만)
-- =============================================

-- updated_at 자동 갱신 함수가 없는 경우에만 생성
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 트리거가 없는 경우에만 생성
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_profiles_updated_at'
  ) THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON public.profiles
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- =============================================
-- RLS (Row Level Security) 정책 (기존 정책이 있는 경우 무시)
-- =============================================

-- RLS 활성화 (이미 활성화된 경우 무시)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 기존 정책이 없는 경우에만 생성
DO $$
BEGIN
  -- 사용자 본인 프로필 조회 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Users can view their own profile'
  ) THEN
    CREATE POLICY "Users can view their own profile"
      ON public.profiles
      FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
  END IF;

  -- 사용자 본인 프로필 수정 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Users can update their own profile'
  ) THEN
    CREATE POLICY "Users can update their own profile"
      ON public.profiles
      FOR UPDATE
      TO authenticated
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- =============================================
-- 헬퍼 함수: 관심사로 사용자 검색
-- =============================================

CREATE OR REPLACE FUNCTION public.search_profiles_by_interest(interest_keyword TEXT)
RETURNS TABLE (
  user_id UUID,
  job TEXT,
  interests JSONB,
  inflow_channels JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.job,
    p.interests,
    p.inflow_channels
  FROM public.profiles p
  WHERE p.interests @> to_jsonb(ARRAY[interest_keyword]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 헬퍼 함수: 유입 채널로 사용자 검색
-- =============================================

CREATE OR REPLACE FUNCTION public.search_profiles_by_inflow_channel(channel TEXT)
RETURNS TABLE (
  user_id UUID,
  job TEXT,
  interests JSONB,
  inflow_channels JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.job,
    p.interests,
    p.inflow_channels
  FROM public.profiles p
  WHERE p.inflow_channels @> to_jsonb(ARRAY[channel]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- 코멘트
-- =============================================

COMMENT ON TABLE public.profiles IS 'Supabase auth.users 확장 프로필 정보';
COMMENT ON COLUMN public.profiles.job IS '직업';
COMMENT ON COLUMN public.profiles.interests IS '관심사 목록 (JSONB 배열, 예: ["개발", "엔지니어링", "제품관리"])';
COMMENT ON COLUMN public.profiles.inflow_channels IS '유입 채널 목록 (JSONB 배열, 예: ["youtube", "instagram", "facebook"])';



--- 프로필 상태 추가함
CREATE TYPE profile_status AS ENUM ('deleted', 'suspended');
ALTER TABLE profiles ADD COLUMN status profile_status;
CREATE INDEX idx_profiles_status ON profiles(status);