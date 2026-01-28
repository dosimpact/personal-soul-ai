-- =============================================
-- 큐레이션 스누즈 테이블
-- =============================================
-- 설명: 큐레이션 일시정지 시점의 스냅샷을 저장
-- =============================================

CREATE TABLE IF NOT EXISTS public.curation_snooze (
  -- 기본 필드
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted_at TIMESTAMP WITH TIME ZONE,
  -- 버전 관리
  version INTEGER DEFAULT 1 NOT NULL,
  -- 사용자 정보
  user_id UUID NOT NULL,
  -- 큐레이션 정보
  curation_id UUID NOT NULL,
  curation_snapshot JSONB NOT NULL
);

-- =============================================
-- 외래키 제약조건
-- =============================================

-- profiles 테이블과 연결
ALTER TABLE public.curation_snooze
  ADD CONSTRAINT fk_curation_snooze_user_id
  FOREIGN KEY (user_id)
  REFERENCES public.profiles(id)
  ON DELETE CASCADE;

-- curation 테이블과 연결
-- 참고: curation이 삭제되어도 스누즈 스냅샷은 보존됨 (스냅샷의 특성상)
ALTER TABLE public.curation_snooze
  ADD CONSTRAINT fk_curation_snooze_curation_id
  FOREIGN KEY (curation_id)
  REFERENCES public.curation(id)
  ON DELETE RESTRICT;

-- =============================================
-- 인덱스
-- =============================================

-- 사용자별 스누즈 조회 최적화
CREATE INDEX IF NOT EXISTS idx_curation_snooze_user_id 
  ON public.curation_snooze (user_id, created_at DESC) 
  WHERE deleted_at IS NULL;

-- 큐레이션별 스누즈 조회 최적화
CREATE INDEX IF NOT EXISTS idx_curation_snooze_curation_id 
  ON public.curation_snooze (curation_id, created_at DESC) 
  WHERE deleted_at IS NULL;

-- 큐레이션 스냅샷 검색 (JSONB GIN 인덱스)
CREATE INDEX IF NOT EXISTS idx_curation_snooze_snapshot 
  ON public.curation_snooze USING GIN (curation_snapshot);

-- =============================================
-- 트리거: updated_at 자동 갱신
-- =============================================

CREATE TRIGGER update_curation_snooze_updated_at
  BEFORE UPDATE ON public.curation_snooze
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- version 자동 증가 트리거
CREATE TRIGGER increment_curation_snooze_version
  BEFORE UPDATE ON public.curation_snooze
  FOR EACH ROW
  EXECUTE FUNCTION increment_version_column();

-- =============================================
-- RLS (Row Level Security) 정책
-- =============================================

-- RLS 활성화
ALTER TABLE public.curation_snooze ENABLE ROW LEVEL SECURITY;

-- 로그인한 사용자는 본인의 스누즈만 조회 가능
-- (auth.uid()는 profiles.id와 1:1 관계)
CREATE POLICY "Users can view their own curation snoozes"
  ON public.curation_snooze
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND deleted_at IS NULL);

-- 로그인한 사용자는 본인의 스누즈만 생성 가능
CREATE POLICY "Users can create their own curation snoozes"
  ON public.curation_snooze
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 스누즈만 수정 가능
CREATE POLICY "Users can update their own curation snoozes"
  ON public.curation_snooze
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 스누즈만 삭제 가능 (hard delete)
CREATE POLICY "Users can delete their own curation snoozes"
  ON public.curation_snooze
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================
-- 코멘트
-- =============================================

COMMENT ON TABLE public.curation_snooze IS '큐레이션 일시정지 스냅샷 관리';
COMMENT ON COLUMN public.curation_snooze.id IS '스누즈 고유 ID';
COMMENT ON COLUMN public.curation_snooze.version IS '버전 관리 (낙관적 잠금)';
COMMENT ON COLUMN public.curation_snooze.user_id IS '사용자 ID (profiles.id 참조)';
COMMENT ON COLUMN public.curation_snooze.curation_id IS '큐레이션 ID (curation.id 참조)';
COMMENT ON COLUMN public.curation_snooze.curation_snapshot IS '일시정지 시점의 큐레이션 전체 데이터 스냅샷 (JSONB)';
COMMENT ON COLUMN public.curation_snooze.deleted_at IS 'Soft delete 시간';

