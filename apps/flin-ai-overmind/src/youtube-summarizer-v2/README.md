# YouTube Summarizer V2

YouTube 비디오 스크립트 요약 서비스의 새로운 버전(V2)입니다.

## 개요

기존 `summary_data_youtube_collection` 관련 로직을 제거하고, 새로운 데이터베이스 스키마 `summary_youtube_video_script_v2`에 맞춰 시스템을 재설계했습니다.

## 주요 변경사항

- **기존 컬렉션 관리 로직 완전 제거**: `summary_data_youtube_collection` 관련 모든 코드 제거
- **새로운 데이터 구조**: `summary_youtube_video_script_v2` 테이블 사용
- **API 엔드포인트 구조 유지**: 기존과 동일한 경로 구조 유지
- **요약 액션 기능 유지**: 데이터 저장 방식만 변경

## 구조

```
youtube-summarizer-v2/
├── controllers/          # API 컨트롤러
├── services/            # 비즈니스 로직 서비스
├── dto/                 # 데이터 전송 객체
├── entities/            # 데이터베이스 엔티티
├── repositories/        # 데이터 접근 계층
├── interfaces/          # 타입 인터페이스
├── constants/           # 상수 정의
└── youtube-summarizer-v2.module.ts  # 메인 모듈
```

## API 엔드포인트

### 요약 생성
- `POST /summary/video` - YouTube 비디오 요약 생성

### 요약 데이터 관리
- `GET /summary-data` - 요약 데이터 목록 조회 (필터링 및 페이지네이션 지원)
- `GET /summary-data/:id` - ID로 요약 데이터 조회
- `GET /summary-data/video/:videoId` - 비디오 ID로 요약 데이터 조회
- `POST /summary-data` - 요약 데이터 생성
- `PUT /summary-data/video/:videoId` - 비디오 ID로 요약 데이터 업데이트 (upsert)
- `DELETE /summary-data/:id` - ID로 요약 데이터 삭제
- `DELETE /summary-data/video/:videoId` - 비디오 ID로 요약 데이터 삭제

### 요청 파라미터

#### GenerateSummaryV2Dto
```typescript
{
  video_id: string;                    // 필수: YouTube 비디오 ID
  action: SummaryActionType[];        // 필수: 실행할 요약 액션 배열
  promptVersionCode?: string;         // 선택: 프롬프트 버전 코드
  model?: string;                     // 선택: 사용할 AI 모델
  usingPromptManagement?: boolean;    // 선택: 프롬프트 관리 시스템 사용 여부
}
```

## 데이터베이스 스키마

새로운 `summary_youtube_video_script_v2` 테이블은 다음과 같은 구조를 가집니다:

- `id`: 기본 키
- `version`: 버전 번호 (기본값: 1)
- `video_id`: YouTube 비디오 ID (인덱스)
- `title`: 비디오 제목
- `url`: 비디오 URL
- `description`: 비디오 설명
- `channel_url`: 채널 URL
- `upload_date`: 업로드 날짜
- `duration`: 비디오 길이
- `view_count`: 조회수
- `prompt_type`: 프롬프트 타입
- `language_code`: 언어 코드
- `summary`: 요약 내용
- `prompt_version`: 프롬프트 버전
- `model`: 사용된 AI 모델
- `created_at`: 생성 시간
- `updated_at`: 수정 시간

## 사용법

### 1. 모듈 임포트

```typescript
import { YoutubeSummarizerV2Module } from './youtube-summarizer-v2/youtube-summarizer-v2.module';

@Module({
  imports: [YoutubeSummarizerV2Module],
})
export class AppModule {}
```

### 2. 서비스 사용

```typescript
import { SummaryGenerateV2Service } from './youtube-summarizer-v2/services';

@Injectable()
export class SomeService {
  constructor(
    private readonly summaryGenerateV2Service: SummaryGenerateV2Service,
  ) {}

  async generateSummary(videoId: string) {
    const result = await this.summaryGenerateV2Service.summaryVideo({
      video_id: videoId,
      action: ['clone', 'summaryGeneral'],
      model: 'gpt-4.1-nano',
      promptVersionCode: 'v1.0',
      usingPromptManagement: true,
    });
    
    return result;
  }
}
```

## 요약 액션

지원되는 요약 액션들:

- `clone`: 원본 스크립트 복사
- `summaryGeneral`: 일반 요약
- `summary3line`: 3줄 요약
- `summaryArticle`: 기사형 요약
- `summaryQnA`: Q&A 형태 요약
- `summaryVideoTagRoles`: 역할별 태그 생성
- `summaryVideoTagCategories`: 카테고리별 태그 생성

## 응답 형식

모든 API는 일관된 응답 형식을 사용합니다:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

interface SummaryFilterOptions {
  videoId?: string;
  prompt_type?: string;
  language_code?: string;
  prompt_version?: string;
  model?: string;
  limit?: number;
  offset?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}
```

## 개발 환경 설정

1. 의존성 설치
```bash
pnpm install
```

2. 데이터베이스 마이그레이션 실행
```bash
# 새로운 테이블 생성
psql -d your_database -f sql/9.summary_youtube_video_script_v2.sql
```

3. 애플리케이션 실행
```bash
pnpm run start:dev
```

## 테스트

```bash
# 단위 테스트
pnpm run test

# E2E 테스트
pnpm run test:e2e
```

## 주요 특징

- **버전 관리**: 각 요약 데이터는 버전 번호를 가져 이력 추적 가능
- **인덱스 최적화**: `video_id` 필드에 인덱스가 설정되어 빠른 조회 지원
- **유연한 필터링**: 다양한 조건으로 요약 데이터 검색 및 필터링 가능
- **페이지네이션**: 대용량 데이터 처리를 위한 페이지네이션 지원
- **프롬프트 관리**: 프롬프트 버전 관리 시스템과 연동
- **다중 액션**: 한 번의 요청으로 여러 요약 액션 동시 실행 가능

## 라이센스

이 프로젝트는 MIT 라이센스 하에 배포됩니다.
