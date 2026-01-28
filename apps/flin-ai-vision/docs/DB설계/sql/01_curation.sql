-- =============================================
-- 큐레이션 테이블
-- =============================================
-- 설명: 관리자가 생성한 비디오 큐레이션 목록을 관리
-- =============================================

CREATE TABLE IF NOT EXISTS public.curation (
  -- 기본 필드
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted_at TIMESTAMP WITH TIME ZONE,
  -- 버전 관리
  version INTEGER DEFAULT 1 NOT NULL,
  -- 큐레이션 정보
  active BOOLEAN DEFAULT true NOT NULL,
  priority INTEGER DEFAULT 0 NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  video_ids JSONB DEFAULT '[]'::jsonb NOT NULL
);

-- =============================================
-- 인덱스
-- =============================================

-- 활성화된 큐레이션을 우선순위별로 빠르게 조회
CREATE INDEX IF NOT EXISTS idx_curation_active_priority 
  ON public.curation (active, priority DESC) 
  WHERE deleted_at IS NULL;

-- 특정 비디오 ID를 포함하는 큐레이션 검색 (JSONB GIN 인덱스)
CREATE INDEX IF NOT EXISTS idx_curation_video_ids 
  ON public.curation USING GIN (video_ids);

-- =============================================
-- 트리거: updated_at 자동 갱신
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_curation_updated_at
  BEFORE UPDATE ON public.curation
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- version 자동 증가 함수 (낙관적 잠금)
CREATE OR REPLACE FUNCTION increment_version_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.version = OLD.version + 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- version 자동 증가 트리거
CREATE TRIGGER increment_curation_version
  BEFORE UPDATE ON public.curation
  FOR EACH ROW
  EXECUTE FUNCTION increment_version_column();

-- =============================================
-- RLS (Row Level Security) 정책
-- =============================================

-- RLS 활성화
ALTER TABLE public.curation ENABLE ROW LEVEL SECURITY;

-- 모든 사용자(비회원 포함)는 삭제되지 않은 큐레이션을 조회 가능
CREATE POLICY "Anyone can view active curations"
  ON public.curation
  FOR SELECT
  USING (deleted_at IS NULL);

-- 관리자만 큐레이션 생성 가능
CREATE POLICY "Only admins can insert curations"
  ON public.curation
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- 관리자만 큐레이션 수정 가능
CREATE POLICY "Only admins can update curations"
  ON public.curation
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- 관리자만 큐레이션 삭제 가능 (실제로는 soft delete를 위한 UPDATE)
CREATE POLICY "Only admins can delete curations"
  ON public.curation
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- =============================================
-- 코멘트
-- =============================================

COMMENT ON TABLE public.curation IS '비디오 큐레이션 목록 관리';
COMMENT ON COLUMN public.curation.id IS '큐레이션 고유 ID';
COMMENT ON COLUMN public.curation.version IS '버전 관리 (낙관적 잠금)';
COMMENT ON COLUMN public.curation.active IS '활성화 여부';
COMMENT ON COLUMN public.curation.priority IS '우선순위 (높을수록 우선)';
COMMENT ON COLUMN public.curation.title IS '큐레이션 제목';
COMMENT ON COLUMN public.curation.subtitle IS '큐레이션 부제목';
COMMENT ON COLUMN public.curation.video_ids IS '큐레이션에 포함된 비디오 ID 목록 (JSONB 배열)';
COMMENT ON COLUMN public.curation.deleted_at IS 'Soft delete 시간';

