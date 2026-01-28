-- =============================================
-- 요약 히스토리 테이블
-- =============================================
-- 설명: 사용자별 비디오 요약 히스토리 관리
-- =============================================

CREATE TABLE IF NOT EXISTS public.summary_history (
  -- 기본 필드
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- 사용자 정보
  user_id UUID NOT NULL,
  
  -- 비디오 정보
  title TEXT NOT NULL,
  video_id TEXT NOT NULL,
  video_summary_id JSONB DEFAULT '[]'::jsonb NOT NULL
);

-- =============================================
-- 컬럼 추가: updated_at
-- =============================================

-- updated_at 컬럼이 없는 경우에만 추가
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'summary_history' 
    AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.summary_history 
      ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL;
  END IF;
END $$;

-- =============================================
-- 외래키 제약조건
-- =============================================

-- profiles 테이블과 연결
ALTER TABLE public.summary_history
  ADD CONSTRAINT fk_summary_history_user_id
  FOREIGN KEY (user_id)
  REFERENCES public.profiles(id)
  ON DELETE CASCADE;

-- =============================================
-- 인덱스
-- =============================================

-- 사용자별 히스토리 조회 최적화
CREATE INDEX IF NOT EXISTS idx_summary_history_user_id 
  ON public.summary_history (user_id, created_at DESC)
  WHERE deleted_at IS NULL;

-- 비디오 ID로 히스토리 조회
CREATE INDEX IF NOT EXISTS idx_summary_history_video_id 
  ON public.summary_history (video_id)
  WHERE deleted_at IS NULL;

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

CREATE TRIGGER update_summary_history_updated_at
  BEFORE UPDATE ON public.summary_history
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- RLS (Row Level Security) 정책
-- =============================================

-- RLS 활성화
ALTER TABLE public.summary_history ENABLE ROW LEVEL SECURITY;

-- 로그인한 사용자는 본인의 히스토리만 조회 가능
-- (auth.uid()는 profiles.id와 1:1 관계)
CREATE POLICY "Users can view their own summary history"
  ON public.summary_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 히스토리만 생성 가능
CREATE POLICY "Users can create their own summary history"
  ON public.summary_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 히스토리만 수정 가능 (soft delete 포함)
CREATE POLICY "Users can update their own summary history"
  ON public.summary_history
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 히스토리만 삭제 가능 (hard delete)
CREATE POLICY "Users can delete their own summary history"
  ON public.summary_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================
-- 코멘트
-- =============================================

COMMENT ON TABLE public.summary_history IS '사용자별 비디오 요약 히스토리';
COMMENT ON COLUMN public.summary_history.id IS '히스토리 고유 ID';
COMMENT ON COLUMN public.summary_history.created_at IS '생성 시간';
COMMENT ON COLUMN public.summary_history.updated_at IS '수정 시간';
COMMENT ON COLUMN public.summary_history.user_id IS '사용자 ID (profiles.id 참조)';
COMMENT ON COLUMN public.summary_history.title IS '비디오 제목';
COMMENT ON COLUMN public.summary_history.video_id IS '비디오 ID';
COMMENT ON COLUMN public.summary_history.video_summary_id IS '비디오 요약 ID 목록 (JSONB 배열, 온보딩용)';
COMMENT ON COLUMN public.summary_history.deleted_at IS 'Soft delete 시간';

