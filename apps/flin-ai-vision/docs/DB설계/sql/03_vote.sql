-- =============================================
-- 투표 테이블
-- =============================================
-- 설명: 사용자의 요약에 대한 투표 및 피드백 관리
-- =============================================

CREATE TABLE IF NOT EXISTS public.vote (
  -- 기본 필드
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- 버전 관리
  version INTEGER DEFAULT 1 NOT NULL,
  
  -- 투표 정보
  user_id UUID NOT NULL,
  summary_id BIGINT NOT NULL,
  video_id VARCHAR(32) NOT NULL,
  summary_type VARCHAR(32) NOT NULL,
  vote_type VARCHAR(32) NOT NULL CHECK (vote_type IN ('up', 'down')),
  
  -- 피드백
  feedback_up JSONB DEFAULT '[]'::jsonb,
  feedback_down JSONB DEFAULT '[]'::jsonb
);

-- =============================================
-- 외래키 제약조건
-- =============================================

-- profiles 테이블과 연결
ALTER TABLE public.vote
  ADD CONSTRAINT fk_vote_user_id
  FOREIGN KEY (user_id)
  REFERENCES public.profiles(id)
  ON DELETE CASCADE;

-- =============================================
-- 인덱스
-- =============================================

-- 비디오 ID별 투표 조회 최적화
CREATE INDEX IF NOT EXISTS idx_vote_video_id 
  ON public.vote (video_id)
  WHERE deleted_at IS NULL;

-- 요약 타입별 투표 조회 최적화
CREATE INDEX IF NOT EXISTS idx_vote_summary_type 
  ON public.vote (summary_type)
  WHERE deleted_at IS NULL;


-- =============================================
-- 트리거: updated_at 자동 갱신
-- =============================================

CREATE TRIGGER update_vote_updated_at
  BEFORE UPDATE ON public.vote
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


-- version 자동 증가 트리거
CREATE TRIGGER increment_vote_version
  BEFORE UPDATE ON public.vote
  FOR EACH ROW
  EXECUTE FUNCTION increment_version_column();

-- =============================================
-- RLS (Row Level Security) 정책
-- =============================================

-- RLS 활성화
ALTER TABLE public.vote ENABLE ROW LEVEL SECURITY;

-- 로그인한 사용자는 본인의 투표만 조회 가능
-- (auth.uid()는 profiles.id와 1:1 관계)
CREATE POLICY "Users can view their own votes"
  ON public.vote
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 투표만 생성 가능
CREATE POLICY "Users can create their own votes"
  ON public.vote
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 투표만 수정 가능
CREATE POLICY "Users can update their own votes"
  ON public.vote
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 로그인한 사용자는 본인의 투표만 삭제 가능 (hard delete)
CREATE POLICY "Users can delete their own votes"
  ON public.vote
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================
-- 뷰: 요약별 투표 통계
-- =============================================

drop view if exists public.vote_statistics;


create view public.vote_statistics with (security_invoker = on) as
 SELECT video_id,
    count(
        CASE
            WHEN vote_type::text = 'up'::text THEN 1
            ELSE NULL::integer
        END) AS up_votes,
    count(
        CASE
            WHEN vote_type::text = 'down'::text THEN 1
            ELSE NULL::integer
        END) AS down_votes,
    count(*) AS total_votes,
    round(count(
        CASE
            WHEN vote_type::text = 'up'::text THEN 1
            ELSE NULL::integer
        END)::numeric / NULLIF(count(*)::numeric, 0::numeric) * 100::numeric, 2) AS up_vote_percentage
   FROM vote
  WHERE deleted_at IS NULL
  GROUP BY video_id;

-- =============================================
-- 코멘트
-- =============================================

COMMENT ON TABLE public.vote IS '사용자 투표 및 피드백 관리';
COMMENT ON COLUMN public.vote.id IS '투표 고유 ID';
COMMENT ON COLUMN public.vote.version IS '버전 관리 (낙관적 잠금)';
COMMENT ON COLUMN public.vote.user_id IS '사용자 ID (profiles.id 참조)';
COMMENT ON COLUMN public.vote.summary_id IS '요약 ID (BIGINT)';
COMMENT ON COLUMN public.vote.video_id IS '비디오 ID';
COMMENT ON COLUMN public.vote.summary_type IS '요약 타입';
COMMENT ON COLUMN public.vote.vote_type IS '투표 타입 (up: 좋아요, down: 싫어요)';
COMMENT ON COLUMN public.vote.feedback_up IS '긍정 피드백 목록 (JSONB)';
COMMENT ON COLUMN public.vote.feedback_down IS '부정 피드백 목록 (JSONB)';
COMMENT ON COLUMN public.vote.deleted_at IS 'Soft delete 시간';
COMMENT ON VIEW public.vote_statistics IS '요약별 투표 통계';

