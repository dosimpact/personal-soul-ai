# YouTube Collector V2 - 데이터베이스 엔티티 생성

## 개요
YouTube Collector V2 모듈에서 사용할 데이터베이스 엔티티들을 생성하고 TypeORM 설정을 구성합니다.

## 작업 목록

### 1. 채널 엔티티 (SeedDataYoutubeChannelV2)
- [ ] `entities/seed-data-youtube-channel-v2.entity.ts` 생성
- [ ] 필드 정의:
  - [ ] `id` (Primary Key)
  - [ ] `channel_id` (Unique, YouTube 채널 ID)
  - [ ] `channel_url` (채널 URL)
  - [ ] `title` (채널 제목)
  - [ ] `description` (채널 설명)
  - [ ] `subscriber_count` (구독자 수)
  - [ ] `video_count` (비디오 수)
  - [ ] `view_count` (총 조회수)
  - [ ] `is_active` (활성화 상태)
  - [ ] `last_collection_date` (마지막 수집일)
  - [ ] `collection_status` (수집 상태)
  - [ ] `version` (버전 정보)
  - [ ] `created_at`, `updated_at` (타임스탬프)

### 2. 비디오 엔티티 (RawYoutubeVideoV2)
- [ ] `entities/raw-youtube-video-v2.entity.ts` 생성
- [ ] 필드 정의:
  - [ ] `id` (Primary Key)
  - [ ] `video_id` (Unique, YouTube 비디오 ID)
  - [ ] `channel_id` (채널 ID)
  - [ ] `title` (비디오 제목)
  - [ ] `description` (비디오 설명)
  - [ ] `url` (비디오 URL)
  - [ ] `thumbnail_url` (썸네일 URL)
  - [ ] `upload_date` (업로드 날짜)
  - [ ] `duration` (재생 시간)
  - [ ] `view_count` (조회수)
  - [ ] `like_count` (좋아요 수)
  - [ ] `comment_count` (댓글 수)
  - [ ] `tags` (태그 배열)
  - [ ] `category_id` (카테고리 ID)
  - [ ] `language` (기본 언어)
  - [ ] `is_public` (공개 여부)
  - [ ] `collection_status` (수집 상태)
  - [ ] `script_collected` (스크립트 수집 여부)
  - [ ] `frame_captured` (프레임 캡처 여부)
  - [ ] `version` (버전 정보)
  - [ ] `created_at`, `updated_at` (타임스탬프)

### 3. 스크립트 엔티티 (RawDataYoutubeVideoScriptV2)
- [ ] `entities/raw-data-youtube-video-script-v2.entity.ts` 생성
- [ ] 필드 정의:
  - [ ] `id` (Primary Key)
  - [ ] `video_id` (비디오 ID)
  - [ ] `language` (언어 코드)
  - [ ] `script_type` (스크립트 타입: auto/manual)
  - [ ] `content` (스크립트 내용)
  - [ ] `word_count` (단어 수)
  - [ ] `duration` (총 재생 시간)
  - [ ] `segments` (JSONB, 시간별 세그먼트)
  - [ ] `confidence` (신뢰도)
  - [ ] `is_primary` (주요 스크립트 여부)
  - [ ] `version` (버전 정보)
  - [ ] `created_at`, `updated_at` (타임스탬프)
- [ ] 복합 유니크 제약조건: `(video_id, language, script_type)`

### 4. 프레임 캡처 엔티티 (YoutubeFrameCaptureV2)
- [ ] `entities/youtube-frame-capture-v2.entity.ts` 생성
- [ ] 필드 정의:
  - [ ] `id` (Primary Key)
  - [ ] `video_id` (비디오 ID)
  - [ ] `frame_type` (프레임 타입: thumbnail/preview/custom)
  - [ ] `time_position` (캡처 시간 위치)
  - [ ] `image_url` (이미지 URL)
  - [ ] `file_path` (로컬 파일 경로)
  - [ ] `width` (이미지 너비)
  - [ ] `height` (이미지 높이)
  - [ ] `file_size` (파일 크기)
  - [ ] `version` (버전 정보)
  - [ ] `created_at` (생성일시)

### 5. 인터페이스 정의
- [ ] `interfaces/script-segment.interface.ts` 생성
- [ ] ScriptSegment 인터페이스 정의:
  - [ ] `start_time` (시작 시간)
  - [ ] `end_time` (종료 시간)
  - [ ] `text` (세그먼트 텍스트)
  - [ ] `confidence` (신뢰도)

### 6. 엔티티 인덱스 파일
- [ ] `entities/index.ts` 생성
- [ ] 모든 엔티티 export

### 7. 데이터베이스 마이그레이션
- [ ] SQL DDL 스크립트 생성 (`sql/` 디렉터리)
- [ ] TypeORM 마이그레이션 파일 생성
- [ ] 테이블 생성 및 인덱스 설정

### 8. 엔티티 관계 설정
- [ ] 채널과 비디오 간 관계 설정
- [ ] 비디오와 스크립트 간 관계 설정
- [ ] 비디오와 프레임 캡처 간 관계 설정

## 완료 조건
- [ ] 모든 엔티티가 정상적으로 생성됨
- [ ] TypeORM 설정이 올바르게 구성됨
- [ ] 데이터베이스 테이블이 정상적으로 생성됨
- [ ] 엔티티 간 관계가 올바르게 설정됨
- [ ] 인덱스와 제약조건이 올바르게 설정됨

## 참고 사항
- 기존 V1 엔티티와 완전히 분리된 테이블 사용
- JSONB 타입을 활용한 유연한 데이터 저장
- 버전 관리 필드 포함
- 적절한 인덱스 설정으로 성능 최적화 