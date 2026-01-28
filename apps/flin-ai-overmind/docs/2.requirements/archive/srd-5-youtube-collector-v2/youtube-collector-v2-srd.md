# YouTube Collector V2 요구사항 명세서 (SRD)

## 1. 개요

### 1.1 목적
기존 `youtube-collector` 모듈을 개선하여 더 효율적이고 확장 가능한 YouTube 데이터 수집 시스템을 구축합니다.

### 1.2 범위
- YouTube 채널 정보 수집
- YouTube 비디오 정보 수집
- YouTube 스크립트(자막) 수집
- YouTube 프레임 캡처
- 데이터베이스 저장 및 관리

### 1.3 중요 제약사항
**⚠️ 주의사항**: 이 모듈은 `src/youtube-collector-v2/` 디렉터리 하위에만 구현되어야 하며, 기존 `src/youtube-collector/` 모듈과는 완전히 독립적으로 동작해야 합니다.

### 1.4 아키텍처 설계 원칙
- **레이어 분리**: YouTube API/youtube-dl 라이브러리 레이어와 데이터베이스 저장 레이어를 폴더 단위로 명확히 구분
- **유연한 데이터 수집**: `usingSaveDB` 필드를 통한 데이터 수집/저장 옵션 제공
- **데이터 소스 선택**: `onlyFromDB` 필드를 통한 DB 전용 조회 vs 실시간 수집 옵션 제공

## 2. 시스템 요구사항

### 2.1 기능적 요구사항

#### 2.1.1 YouTube API 관리
- **FR-001**: YouTube Data API v3 키 검증 기능
- **FR-002**: API 키 유효성 검사 및 에러 처리
- **FR-003**: API 할당량 관리 및 모니터링

#### 2.1.2 채널 관리
- **FR-004**: 채널 URL로 채널 ID 추출
- **FR-005**: 채널 정보 조회 (제목, 설명, 구독자 수 등)
- **FR-006**: 채널의 비디오 목록 조회 (페이지네이션 지원)
- **FR-007**: 채널의 모든 비디오 일괄 조회
- **FR-008**: 채널 정보 수집 시 `usingSaveDB` 옵션을 통한 저장 여부 선택
- **FR-009**: 채널 정보 조회 시 `onlyFromDB` 옵션을 통한 데이터 소스 선택

#### 2.1.3 비디오 정보 수집
- **FR-010**: 비디오 URL로 비디오 정보 추출
- **FR-011**: 비디오 메타데이터 수집 (제목, 설명, 업로드 날짜, 조회수 등)
- **FR-012**: 비디오 정보 데이터베이스 저장
- **FR-013**: 중복 비디오 처리 및 업데이트
- **FR-014**: 비디오 정보 수집 시 `usingSaveDB` 옵션을 통한 저장 여부 선택
- **FR-015**: 비디오 정보 조회 시 `onlyFromDB` 옵션을 통한 데이터 소스 선택

#### 2.1.4 스크립트(자막) 수집
- **FR-016**: YouTube 비디오 자막 다운로드
- **FR-017**: 다국어 자막 지원 (한국어, 영어 우선)
- **FR-018**: 자막 텍스트 추출 및 정제
- **FR-019**: 자막 데이터베이스 저장
- **FR-020**: 자막 수집 실패 시 재시도 메커니즘
- **FR-021**: 자막 수집 시 `usingSaveDB` 옵션을 통한 저장 여부 선택
- **FR-022**: 자막 조회 시 `onlyFromDB` 옵션을 통한 데이터 소스 선택

#### 2.1.5 프레임 캡처
- **FR-023**: YouTube 비디오 썸네일 추출
- **FR-024**: 비디오 프레임 캡처 (특정 시간대)
- **FR-025**: 프레임 이미지 저장 및 관리
- **FR-026**: 프레임 캡처 시 `usingSaveDB` 옵션을 통한 저장 여부 선택
- **FR-027**: 프레임 조회 시 `onlyFromDB` 옵션을 통한 데이터 소스 선택

#### 2.1.6 데이터 관리
- **FR-028**: 수집된 데이터의 버전 관리
- **FR-029**: 데이터 수집 상태 추적
- **FR-030**: 수집 실패 원인 기록
- **FR-031**: 데이터 정합성 검증

### 2.2 비기능적 요구사항

#### 2.2.1 성능 요구사항
- **NFR-001**: API 호출 응답 시간 5초 이내
- **NFR-002**: 대용량 채널 처리 시 메모리 효율성
- **NFR-003**: 동시 요청 처리 지원 (최대 10개)

#### 2.2.2 안정성 요구사항
- **NFR-004**: API 할당량 초과 시 자동 대기
- **NFR-005**: 네트워크 오류 시 재시도 (최대 3회)
- **NFR-006**: 부분 실패 시 부분 성공 데이터 보존

#### 2.2.3 확장성 요구사항
- **NFR-007**: 새로운 YouTube API 기능 추가 용이성
- **NFR-008**: 다양한 데이터 소스 확장 가능
- **NFR-009**: 플러그인 형태의 수집기 추가 지원

## 3. 데이터 모델

### 3.1 채널 엔티티 (SeedDataYoutubeChannelV2)

```typescript
interface SeedDataYoutubeChannelV2 {
  id: number;                    // 고유 식별자
  channel_id: string;           // YouTube 채널 ID
  channel_url: string;          // 채널 URL
  title: string;                // 채널 제목
  description: string | null;   // 채널 설명
  subscriber_count: number | null; // 구독자 수
  video_count: number | null;   // 비디오 수
  view_count: number | null;    // 총 조회수
  is_active: boolean;           // 활성화 상태
  last_collection_date: Date | null; // 마지막 수집일
  collection_status: string;    // 수집 상태
  version: number;              // 버전 정보
  created_at: Date;             // 생성일시
  updated_at: Date;             // 수정일시
}
```

### 3.2 비디오 엔티티 (RawYoutubeVideoV2)

```typescript
interface RawYoutubeVideoV2 {
  id: number;                    // 고유 식별자
  video_id: string;             // YouTube 비디오 ID
  channel_id: string;           // 채널 ID
  title: string;                // 비디오 제목
  description: string | null;   // 비디오 설명
  url: string;                  // 비디오 URL
  thumbnail_url: string | null; // 썸네일 URL
  upload_date: string | null;   // 업로드 날짜
  duration: number | null;      // 재생 시간 (초)
  view_count: number | null;    // 조회수
  like_count: number | null;    // 좋아요 수
  comment_count: number | null; // 댓글 수
  tags: string[] | null;        // 태그 배열
  category_id: string | null;   // 카테고리 ID
  language: string | null;      // 기본 언어
  is_public: boolean;           // 공개 여부
  collection_status: string;    // 수집 상태
  script_collected: boolean;    // 스크립트 수집 여부
  frame_captured: boolean;      // 프레임 캡처 여부
  version: number;              // 버전 정보
  created_at: Date;             // 생성일시
  updated_at: Date;             // 수정일시
}
```

### 3.3 스크립트 엔티티 (RawDataYoutubeVideoScriptV2)

```typescript
interface RawDataYoutubeVideoScriptV2 {
  id: number;                    // 고유 식별자
  video_id: string;             // 비디오 ID
  language: string;             // 언어 코드
  script_type: string;          // 스크립트 타입 (auto/manual)
  content: string;              // 스크립트 내용
  word_count: number;           // 단어 수
  duration: number | null;      // 총 재생 시간
  segments: ScriptSegment[] | null; // 시간별 세그먼트
  confidence: number | null;    // 신뢰도 (자동 생성 시)
  is_primary: boolean;          // 주요 스크립트 여부
  version: number;              // 버전 정보
  created_at: Date;             // 생성일시
  updated_at: Date;             // 수정일시
}

interface ScriptSegment {
  start_time: number;           // 시작 시간 (초)
  end_time: number;             // 종료 시간 (초)
  text: string;                 // 세그먼트 텍스트
  confidence: number | null;    // 신뢰도
}
```

### 3.4 프레임 캡처 엔티티 (YoutubeFrameCaptureV2)

```typescript
interface YoutubeFrameCaptureV2 {
  id: number;                    // 고유 식별자
  video_id: string;             // 비디오 ID
  frame_type: string;           // 프레임 타입 (thumbnail/preview/custom)
  time_position: number | null; // 캡처 시간 위치 (초)
  image_url: string;            // 이미지 URL
  file_path: string | null;     // 로컬 파일 경로
  width: number | null;         // 이미지 너비
  height: number | null;        // 이미지 높이
  file_size: number | null;     // 파일 크기 (bytes)
  version: number;              // 버전 정보
  created_at: Date;             // 생성일시
}
```

## 4. API 명세

### 4.1 YouTube API 관리

#### 4.1.1 API 키 검증
**엔드포인트**: `GET /youtube-collector-v2/api/validate-key`

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "valid": true,
    "quota_remaining": 10000,
    "quota_limit": 10000
  },
  "message": "API 키가 유효합니다"
}
```

#### 4.1.2 채널 ID 추출
**엔드포인트**: `GET /youtube-collector-v2/api/extract-channel-id?url={channelUrl}`

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "channel_id": "UC_x5XG1OV2P6uZZ5FSM9Ttw",
    "channel_url": "https://www.youtube.com/channel/UC_x5XG1OV2P6uZZ5FSM9Ttw"
  },
  "message": "채널 ID 추출 완료"
}
```

### 4.2 채널 관리

#### 4.2.1 채널 정보 조회
**엔드포인트**: `GET /youtube-collector-v2/channel/info?url={channelUrl}&usingSaveDB={boolean}&onlyFromDB={boolean}`

**쿼리 파라미터**:
- `url`: 채널 URL (필수)
- `usingSaveDB`: 데이터 수집 후 DB 저장 여부 (기본값: false)
- `onlyFromDB`: DB 데이터만 조회할지 여부 (기본값: false)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "channel_id": "UC_x5XG1OV2P6uZZ5FSM9Ttw",
    "title": "Google Developers",
    "description": "Google Developers 공식 채널",
    "subscriber_count": 1000000,
    "video_count": 5000,
    "view_count": 100000000
  },
  "message": "채널 정보 조회 완료"
}
```

#### 4.2.2 채널 비디오 목록 조회
**엔드포인트**: `GET /youtube-collector-v2/channel/{channelId}/videos?maxResults={maxResults}&pageToken={pageToken}&usingSaveDB={boolean}&onlyFromDB={boolean}`

**쿼리 파라미터**:
- `maxResults`: 최대 결과 수 (기본값: 50)
- `pageToken`: 페이지 토큰
- `usingSaveDB`: 데이터 수집 후 DB 저장 여부 (기본값: false)
- `onlyFromDB`: DB 데이터만 조회할지 여부 (기본값: false)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "videos": [
      {
        "video_id": "dQw4w9WgXcQ",
        "title": "비디오 제목",
        "description": "비디오 설명",
        "upload_date": "2024-01-01",
        "view_count": 1000000
      }
    ],
    "total_videos": 100,
    "next_page_token": "CAUQAA",
    "has_more": true
  },
  "message": "채널 비디오 목록 조회 완료"
}
```

### 4.3 비디오 정보 수집

#### 4.3.1 비디오 정보 수집
**엔드포인트**: `GET /youtube-collector-v2/video/info?url={videoUrl}&usingSaveDB={boolean}&onlyFromDB={boolean}`

**쿼리 파라미터**:
- `url`: 비디오 URL (필수)
- `usingSaveDB`: 데이터 수집 후 DB 저장 여부 (기본값: false)
- `onlyFromDB`: DB 데이터만 조회할지 여부 (기본값: false)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "video_id": "dQw4w9WgXcQ",
    "title": "비디오 제목",
    "description": "비디오 설명",
    "upload_date": "2024-01-01",
    "duration": 3600,
    "view_count": 1000000,
    "like_count": 50000,
    "comment_count": 1000
  },
  "message": "비디오 정보 수집 완료"
}
```

### 4.4 스크립트 수집

#### 4.4.1 스크립트 다운로드
**엔드포인트**: `GET /youtube-collector-v2/script/download?url={videoUrl}&langs={langs}&usingSaveDB={boolean}&onlyFromDB={boolean}`

**쿼리 파라미터**:
- `url`: 비디오 URL (필수)
- `langs`: 언어 코드 (기본값: "ko,en")
- `usingSaveDB`: 데이터 수집 후 DB 저장 여부 (기본값: false)
- `onlyFromDB`: DB 데이터만 조회할지 여부 (기본값: false)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "video_id": "dQw4w9WgXcQ",
    "languages": ["ko", "en"],
    "scripts": {
      "ko": {
        "content": "스크립트 내용...",
        "word_count": 1000,
        "duration": 3600
      },
      "en": {
        "content": "Script content...",
        "word_count": 800,
        "duration": 3600
      }
    }
  },
  "message": "스크립트 다운로드 완료"
}
```

#### 4.4.2 스크립트 수집 및 저장
**엔드포인트**: `GET /youtube-collector-v2/script/collect-and-save?videoId={videoId}&langs={langs}`

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "video_id": "dQw4w9WgXcQ",
    "scripts_saved": 2,
    "languages": ["ko", "en"],
    "total_words": 1800
  },
  "message": "스크립트 수집 및 저장 완료"
}
```

### 4.5 프레임 캡처

#### 4.5.1 프레임 캡처
**엔드포인트**: `GET /youtube-collector-v2/frame/capture?url={videoUrl}&time={time}&type={type}`

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "video_id": "dQw4w9WgXcQ",
    "frame_type": "custom",
    "time_position": 30,
    "image_url": "https://example.com/frame.jpg",
    "width": 1280,
    "height": 720,
    "file_size": 50000
  },
  "message": "프레임 캡처 완료"
}
```

## 5. 에러 처리

### 5.1 에러 응답 형식

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": "상세 에러 정보"
  }
}
```

### 5.2 주요 에러 코드

- **API_KEY_INVALID**: API 키가 유효하지 않음
- **QUOTA_EXCEEDED**: API 할당량 초과
- **CHANNEL_NOT_FOUND**: 채널을 찾을 수 없음
- **VIDEO_NOT_FOUND**: 비디오를 찾을 수 없음
- **SCRIPT_NOT_AVAILABLE**: 자막을 사용할 수 없음
- **NETWORK_ERROR**: 네트워크 오류
- **RATE_LIMIT_EXCEEDED**: 요청 제한 초과

## 6. 데이터베이스 스키마

### 6.1 채널 테이블

```sql
CREATE TABLE IF NOT EXISTS seed_data_youtube_channel_v2 (
    id SERIAL PRIMARY KEY,
    channel_id VARCHAR(50) UNIQUE NOT NULL,
    channel_url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    subscriber_count INTEGER,
    video_count INTEGER,
    view_count BIGINT,
    is_active BOOLEAN DEFAULT true,
    last_collection_date TIMESTAMP,
    collection_status VARCHAR(50) DEFAULT 'pending',
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6.2 비디오 테이블

```sql
CREATE TABLE IF NOT EXISTS raw_youtube_video_v2 (
    id SERIAL PRIMARY KEY,
    video_id VARCHAR(20) UNIQUE NOT NULL,
    channel_id VARCHAR(50) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    thumbnail_url TEXT,
    upload_date VARCHAR(20),
    duration INTEGER,
    view_count BIGINT,
    like_count INTEGER,
    comment_count INTEGER,
    tags TEXT[],
    category_id VARCHAR(20),
    language VARCHAR(10),
    is_public BOOLEAN DEFAULT true,
    collection_status VARCHAR(50) DEFAULT 'pending',
    script_collected BOOLEAN DEFAULT false,
    frame_captured BOOLEAN DEFAULT false,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6.3 스크립트 테이블

```sql
CREATE TABLE IF NOT EXISTS raw_data_youtube_video_script_v2 (
    id SERIAL PRIMARY KEY,
    video_id VARCHAR(20) NOT NULL,
    language VARCHAR(10) NOT NULL,
    script_type VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    word_count INTEGER NOT NULL,
    duration INTEGER,
    segments JSONB,
    confidence DECIMAL(3,2),
    is_primary BOOLEAN DEFAULT false,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(video_id, language, script_type)
);
```

### 6.4 프레임 캡처 테이블

```sql
CREATE TABLE IF NOT EXISTS youtube_frame_capture_v2 (
    id SERIAL PRIMARY KEY,
    video_id VARCHAR(20) NOT NULL,
    frame_type VARCHAR(20) NOT NULL,
    time_position INTEGER,
    image_url TEXT NOT NULL,
    file_path TEXT,
    width INTEGER,
    height INTEGER,
    file_size INTEGER,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 7. 구현 가이드라인

### 7.1 아키텍처 패턴
- **Controller-Service-Repository 패턴** 사용
- **TypeORM**을 사용한 데이터베이스 접근
- **NestJS** 프레임워크 기반 구현

### 7.2 코드 구조
```
src/youtube-collector-v2/
├── controllers/
│   ├── youtube-api-v2.controller.ts
│   ├── youtube-channel-v2.controller.ts
│   ├── youtube-video-v2.controller.ts
│   ├── youtube-script-v2.controller.ts
│   └── youtube-frame-v2.controller.ts
├── services/
│   ├── youtube-api-v2.service.ts
│   ├── youtube-channel-v2.service.ts
│   ├── youtube-video-v2.service.ts
│   ├── youtube-script-v2.service.ts
│   └── youtube-frame-v2.service.ts
├── collectors/           # YouTube API/youtube-dl 라이브러리 레이어
│   ├── youtube-api-collector.ts
│   ├── youtube-script-collector.ts
│   ├── youtube-frame-collector.ts
│   └── youtube-dl-collector.ts
├── repositories/         # 데이터베이스 저장 레이어
│   ├── youtube-channel-v2.repository.ts
│   ├── youtube-video-v2.repository.ts
│   ├── youtube-script-v2.repository.ts
│   └── youtube-frame-v2.repository.ts
├── entities/
│   ├── seed-data-youtube-channel-v2.entity.ts
│   ├── raw-youtube-video-v2.entity.ts
│   ├── raw-data-youtube-video-script-v2.entity.ts
│   └── youtube-frame-capture-v2.entity.ts
├── dto/
│   ├── channel-v2.dto.ts
│   ├── video-v2.dto.ts
│   ├── script-v2.dto.ts
│   └── frame-v2.dto.ts
└── youtube-collector-v2.module.ts
```

### 7.3 테스트 요구사항
- **단위 테스트**: 각 서비스 메서드별 테스트
- **통합 테스트**: API 엔드포인트별 테스트
- **테스트 커버리지**: 80% 이상

## 8. 배포 및 운영

### 8.1 환경 설정
- **개발 환경**: 로컬 개발용 설정
- **스테이징 환경**: 테스트용 설정
- **운영 환경**: 실제 서비스용 설정

### 8.2 모니터링
- **API 응답 시간** 모니터링
- **API 할당량 사용량** 모니터링
- **데이터 수집 성공률** 모니터링
- **에러율** 모니터링

## 9. 변경 이력

| 버전 | 날짜 | 변경 내용 | 작성자 |
|------|------|-----------|--------|
| 1.0 | 2024-12-19 | 초기 요구사항 명세서 작성 | System |

---

**문서 버전**: 1.0  
**최종 수정일**: 2024-12-19  
**작성자**: System  
**검토자**: - 