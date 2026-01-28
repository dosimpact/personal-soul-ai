# DB 모델링 스키마

이 폴더는 Supabase (PostgreSQL) 데이터베이스 스키마 정의를 포함합니다.

## 📋 테이블 목록

### 1. `curation` - 큐레이션 관리
- **목적**: 관리자가 생성한 비디오 큐레이션 목록 관리
- **주요 필드**:
  - `id`: UUID 고유 식별자
  - `title`, `subtitle`: 큐레이션 제목 및 부제목
  - `video_ids`: 비디오 ID 목록 (JSONB)
  - `active`: 활성화 여부
  - `priority`: 우선순위
- **특징**:
  - Soft delete 지원
  - 버전 관리 (낙관적 잠금)
  - 우선순위 기반 정렬 인덱스
- **RLS 정책**:
  - 읽기: 누구나 가능 (비회원 포함)
  - 쓰기/수정/삭제: 관리자만 가능 (`profiles.is_admin = true`)

### 2. `summary_history` - 요약 히스토리
- **목적**: 사용자별 비디오 요약 히스토리 추적
- **주요 필드**:
  - `id`: UUID 고유 식별자
  - `user_id`: 사용자 ID (auth.users 외래키)
  - `video_id`: 비디오 ID
  - `video_summary_id`: 비디오 요약 ID 목록 (JSONB)
- **특징**:
  - RLS (Row Level Security) 활성화
  - 사용자별 접근 제어
  - Soft delete 지원
- **RLS 정책**:
  - 읽기/쓰기/수정/삭제: 로그인한 사용자는 본인의 것만 가능

### 3. `vote` - 투표 및 피드백
- **목적**: 사용자의 요약에 대한 투표 및 피드백 관리
- **주요 필드**:
  - `id`: UUID 고유 식별자
  - `user_id`: 사용자 ID (auth.users 외래키)
  - `summary_id`: 요약 ID
  - `vote_type`: 투표 타입 ('up' | 'down')
  - `feedback_up`, `feedback_down`: 피드백 배열
- **특징**:
  - 사용자당 요약별 하나의 투표만 가능 (UNIQUE 제약)
  - RLS 활성화
  - 투표 통계 뷰 (`vote_statistics`) 제공
- **RLS 정책**:
  - 읽기/쓰기/수정/삭제: 로그인한 사용자는 본인의 것만 가능

### 4. `profiles` - 사용자 프로필 확장
- **목적**: Supabase auth.users 확장 프로필 정보
- **주요 필드**:
  - `id`: 사용자 ID (auth.users와 1:1 관계)
  - `job`: 직업
  - `interests`: 관심사 목록 (JSONB)
  - `inflow_channel`: 유입 채널 목록 (JSONB)
  - `is_admin`: 관리자 권한 여부
- **특징**:
  - auth.users와 1:1 관계
  - 새 사용자 생성 시 자동으로 프로필 생성
  - RLS 활성화
  - JSONB 검색 최적화 (GIN 인덱스)
  - 헬퍼 함수 제공
- **RLS 정책**:
  - 읽기/수정: 로그인한 사용자는 본인의 프로필만 가능


```
CREATE TYPE profile_status AS ENUM ('deleted', 'suspended');

ALTER TABLE profiles ADD COLUMN status profile_status;

CREATE INDEX idx_profiles_status ON profiles(status);
```

## 🚀 실행 순서

SQL 파일은 번호 순서대로 실행해야 합니다:

```bash
1. 00_README.md (이 문서)
2. 01_curation.sql
3. 02_summary_history.sql
4. 03_vote.sql
5. 04_profiles_extension.sql
```

## 📝 주요 기능

### Soft Delete
모든 테이블에 `deleted_at` 필드를 통한 Soft Delete 지원

### 자동 타임스탬프
- `created_at`: 레코드 생성 시 자동 설정
- `updated_at`: 레코드 수정 시 자동 갱신 (트리거)

### Row Level Security (RLS)
- `curation`: 읽기는 누구나 가능, 쓰기/수정/삭제는 관리자만 가능
- `summary_history`: 로그인한 사용자는 본인의 것만 읽기/쓰기/수정/삭제 가능
- `vote`: 로그인한 사용자는 본인의 것만 읽기/쓰기/수정/삭제 가능
- `profiles`: 로그인한 사용자는 본인의 프로필만 접근

### JSONB 필드 활용
- 배열 데이터 저장 (video_ids, interests, inflow_channel 등)
- GIN 인덱스를 통한 빠른 검색

### 버전 관리
- `curation`, `vote` 테이블에 낙관적 잠금을 위한 `version` 필드

## 🔍 유용한 쿼리 예시

### 활성 큐레이션 조회 (우선순위 순)
```sql
SELECT * FROM public.curation
WHERE active = true AND deleted_at IS NULL
ORDER BY priority DESC;
```

### 사용자의 투표 통계 조회
```sql
SELECT * FROM public.vote_statistics
WHERE summary_id = 'your-summary-id';
```

### 특정 관심사를 가진 사용자 검색
```sql
SELECT * FROM public.search_profiles_by_interest('개발');
```

### 특정 유입 채널로 들어온 사용자 검색
```sql
SELECT * FROM public.search_profiles_by_inflow_channel('youtube');
```

## 🔐 보안 고려사항

1. **RLS (Row Level Security)**: 모든 사용자 관련 테이블에 RLS 활성화
2. **외래키 제약**: `ON DELETE CASCADE`로 참조 무결성 유지
3. **UNIQUE 제약**: 중복 투표 방지
4. **CHECK 제약**: vote_type 값 검증

## 👤 관리자 권한 설정

관리자 권한을 부여하려면 다음 쿼리를 실행하세요:

```sql
-- 특정 사용자를 관리자로 설정
UPDATE public.profiles
SET is_admin = true
WHERE id = 'user-uuid-here';

-- 이메일로 관리자 설정 (auth.users와 조인)
UPDATE public.profiles
SET is_admin = true
WHERE id IN (
  SELECT id FROM auth.users
  WHERE email = 'admin@example.com'
);
```

### 관리자 확인

```sql
-- 모든 관리자 목록 조회
SELECT 
  p.id,
  u.email,
  p.is_admin,
  p.created_at
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.is_admin = true;
```

## 📚 추가 참고사항

- Supabase Dashboard에서 테이블 생성 시 자동으로 생성되는 메타 정보는 별도 관리
- 필요에 따라 추가 인덱스나 제약조건 추가 가능
- RLS 정책은 프로젝트 요구사항에 맞게 조정 가능

