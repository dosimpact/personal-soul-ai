# YouTube Summarizer V2 - Software Requirements Document (SRD)

## 1. 서론 (Introduction)

### 1.1 목적 (Purpose)  

본 문서는 YouTube 비디오 스크립트 요약 서비스의 새로운 버전(V2)을 위한 소프트웨어 요구사항 명세서입니다. 기존 `summary_data_youtube_collection` 관련 로직을 제거하고, 새로운 데이터베이스 스키마 `summary_youtube_video_script_v2`에 맞춰 시스템을 재설계하는 것을 목적으로 합니다.

### 1.2 범위 (Scope)
- YouTube 비디오 스크립트 요약 생성 및 관리
- 새로운 데이터베이스 스키마 기반 데이터 저장
- 기존 API 엔드포인트 구조 유지
- 요약 액션 기능 유지 (데이터 저장 방식만 변경)

## 2. 전반적인 설명 (Overall Description)

### 2.1 제품 관점 (Product Perspective)
YouTube Summarizer V2는 기존 YouTube 요약 서비스의 개선된 버전으로, 더 효율적이고 확장 가능한 데이터 구조를 제공합니다. 기존의 복잡한 컬렉션 관리 로직을 제거하고, 개별 비디오 요약에 집중하여 시스템을 단순화합니다.

### 2.2 제품 기능 (Product Functions)
- YouTube 비디오 스크립트 요약 생성
- 다양한 요약 타입 지원 (일반 요약, 3줄 요약, 기사형 요약, Q&A 요약, 태그 생성)
- 요약 결과의 버전 관리
- 프롬프트 버전 관리 시스템 연동
- AI 모델 선택 및 관리

### 2.3 사용자 특성 (User Characteristics)
- 개발자 및 시스템 관리자
- YouTube 콘텐츠 분석가
- AI 기반 콘텐츠 요약 서비스를 활용하는 사용자

### 2.4 제약사항 (Constraints)
- 기존 API 엔드포인트 구조 유지
- 새로운 데이터베이스 스키마 준수
- NestJS 프레임워크 사용
- TypeORM을 통한 데이터베이스 접근

## 3. 시스템 요구사항 (System Requirements)

### 3.1 기능 요구사항 (Functional Requirements)

#### 3.1.1 요약 생성 기능
- **FR-001**: YouTube 비디오 ID를 입력받아 스크립트 요약 생성
- **FR-002**: 다양한 요약 타입 지원 (clone, summaryGeneral, summary3line, summaryArticle, summaryQnA, summaryVideoTagRoles, summaryVideoTagCategories)
- **FR-003**: 프롬프트 버전 코드를 통한 요약 버전 관리
- **FR-004**: AI 모델 선택 기능 (기본값: gpt-4.1-nano)

#### 3.1.2 데이터 관리 기능
- **FR-005**: 새로운 데이터베이스 스키마에 맞춘 데이터 저장
- **FR-006**: 요약 결과의 CRUD 작업 지원
- **FR-007**: 비디오 ID 기반 요약 데이터 조회 및 업데이트

#### 3.1.3 시스템 관리 기능
- **FR-008**: 요약 작업 상태 모니터링
- **FR-009**: 에러 처리 및 로깅
- **FR-010**: 프롬프트 관리 시스템과의 연동

## 4. 사용 사례 시나리오 (Use Case Scenarios)

### 4.1 [YouTube 비디오 요약 생성] 시나리오 상세 분석

#### 사용자 스토리 (User Story)
**As a** 콘텐츠 분석가, **I want to** YouTube 비디오의 스크립트를 다양한 형태로 요약하여, **so that** 콘텐츠의 핵심 내용을 빠르게 파악할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 `/summary/video` 엔드포인트로 POST 요청을 보낸다.
- **흐름 2**: 시스템이 요청 데이터를 검증하고 비디오 ID를 확인한다.
- **흐름 3**: 시스템이 해당 비디오의 원본 스크립트 데이터를 조회한다.
- **흐름 4**: 시스템이 요청된 요약 액션들을 순차적으로 실행한다.
- **흐름 5**: 시스템이 생성된 요약 결과를 새로운 데이터베이스 스키마에 저장한다.
- **흐름 6**: 시스템이 요약 완료 결과를 사용자에게 반환한다.

### 4.2 [요약 데이터 조회] 시나리오 상세 분석

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** 특정 YouTube 비디오의 요약 데이터를 조회하여, **so that** 시스템 상태를 모니터링하고 데이터 품질을 확인할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 `/summary-data/video/:videoId` 엔드포인트로 GET 요청을 보낸다.
- **흐름 2**: 시스템이 해당 비디오 ID에 맞는 요약 데이터를 데이터베이스에서 조회한다.
- **흐름 3**: 시스템이 조회된 데이터를 사용자에게 반환한다.

## 5. 데이터베이스 설계 (Database Schema Design)

### 5.1 새로운 엔티티 구조
```typescript
@Entity("summary_youtube_video_script_v2")
export class SummaryYoutubeVideoScriptV2 {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;

  @Column({ type: "int", default: 1 })
  version: number;

  @Column({ type: "varchar", length: 20, nullable: false })
  video_id: string;

  @Column({ type: "text", nullable: true })
  title: string;

  @Column({ type: "text", nullable: true })
  url: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "text", nullable: true })
  channel_url: string;

  @Column({ type: "timestamptz", nullable: true })
  upload_date: Date;

  @Column({ type: "int", nullable: true })
  duration: number;

  @Column({ type: "bigint", nullable: true })
  view_count: number;

  @Column({ type: "varchar", length: 50, nullable: false })
  prompt_type: string;

  @Column({ type: "varchar", length: 5, nullable: false })
  language_code: string;

  @Column({ type: "text", nullable: true })
  summary: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  prompt_version: string;

  @Column({ type: "varchar", length: 32, nullable: true })
  model: string;
}
```

### 5.2 주요 변경사항
- `summary_data_youtube_collection` 관련 로직 완전 제거
- 새로운 스키마에 맞춘 필드 구조 변경
- `prompt_type`과 `language_code` 필드 추가
- `summary` 필드를 통합하여 모든 요약 타입을 JSON 형태로 저장

## 6. API 설계 (API Specification)

### 6.0 공통 응답 형식
```
Success Response:
{
  "success": true,
  "data": any,
  "message": "string (optional)"
}

Error Response:
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string",
    "details": "any (optional)"
  }
}
```

### 6.1 요약 생성 API
```
POST /summary/video
Content-Type: application/json

Request Body:
{
  "video_id": "string",
  "action": ["clone", "summaryGeneral", "summary3line", "summaryArticle", "summaryQnA", "summaryVideoTagRoles", "summaryVideoTagCategories"],
  "promptVersionCode": "string (optional)",
  "model": "string (optional)",
  "usingPromptManagement": "boolean (optional)"
}

Response:
{
  "success": true,
  "data": {
    "id": "number",
    "video_id": "string",
    "title": "string",
    "url": "string",
    "description": "string",
    "channel_url": "string",
    "upload_date": "Date",
    "duration": "number",
    "view_count": "number",
    "prompt_type": "string",
    "language_code": "string",
    "summary": "string",
    "prompt_version": "string",
    "model": "string",
    "created_at": "Date",
    "updated_at": "Date"
  },
  "message": "요약이 성공적으로 생성되었습니다"
}
```

### 6.2 요약 데이터 조회 API
```
GET /summary-data/video/{videoId}
Response:
{
  "success": true,
  "data": SummaryYoutubeVideoScriptV2,
  "message": "데이터 조회 성공"
}

GET /summary-data/{id}
Response:
{
  "success": true,
  "data": SummaryYoutubeVideoScriptV2,
  "message": "데이터 조회 성공"
}

GET /summary-data
Query Parameters:
- filter: videoId, prompt_type, language_code, prompt_version, model
- sort: created_at, updated_at
- limit: 100 (default)
- offset: 0 (default)
- order: asc, desc (default: desc)

Response:
{
  "success": true,
  "data": {
    "items": SummaryYoutubeVideoScriptV2[],
    "total": "number",
    "limit": "number",
    "offset": "number",
    "hasMore": "boolean"
  },
  "message": "데이터 조회 성공"
}
```

### 6.3 요약 데이터 관리 API
```
POST /summary-data
Request Body: CreateSummaryDataV2Dto
Response:
{
  "success": true,
  "data": SummaryYoutubeVideoScriptV2,
  "message": "데이터 생성 성공"
}

PUT /summary-data/video/{videoId}
Request Body: UpdateSummaryDataV2Dto
Response:
{
  "success": true,
  "data": SummaryYoutubeVideoScriptV2,
  "message": "데이터 업데이트 성공"
}
- 없다면 생성, 있다면 업데이트 (upsert 방식)
- 새로 생성되는 경우 비디오 메타데이터 조회 후 자동 입력

DELETE /summary-data/{id}
Response:
{
  "success": true,
  "data": null,
  "message": "데이터 삭제 성공"
}

DELETE /summary-data/video/{videoId}
Response:
{
  "success": true,
  "data": null,
  "message": "데이터 삭제 성공"
}
```

## 7. Nest.js 아키텍처 설계 (Nest.js Architecture Design)

### 7.1 주요 모듈 (Core Modules)
- **YoutubeSummarizerV2Module**: 메인 모듈
- **AIModule**: AI 서비스 연동
- **DatabaseModule**: 데이터베이스 연결
- **PromptManagementModule**: 프롬프트 관리

### 7.2 컨트롤러 (Controllers)
- **SummaryUnifiedV2Controller**: 통합 요약 컨트롤러
  - `/summary/video` - 비디오 요약 생성
- **SummaryDataV2Controller**: 요약 데이터 관리 컨트롤러
  - `/summary-data` - CRUD 작업
  - `/summary-data/video/:videoId` - 비디오 ID 기반 조회

### 7.3 서비스 (Services)
- **SummaryGenerateV2Service**: 요약 생성 비즈니스 로직
  - 다양한 요약 타입 처리
  - AI 모델 연동
  - 에러 처리 및 로깅
- **SummaryDataV2Service**: 요약 데이터 관리
  - CRUD 작업
  - 데이터 검증
  - 트랜잭션 관리

### 7.4 리포지토리 (Repositories)
- **SummaryYoutubeVideoScriptV2Repository**: 새로운 엔티티 기반 데이터 접근
- **RawDataRepository**: 원본 스크립트 데이터 접근

## 8. 구현 TODO 체크리스트

### 8.1 모듈 구조 설정
- [x] `youtube-summarizer-v2` 디렉토리 생성
- [x] `YoutubeSummarizerV2Module` 생성
- [x] 기존 모듈에서 `summary_data_youtube_collection` 관련 코드 제거

### 8.2 엔티티 및 리포지토리
- [x] `SummaryYoutubeVideoScriptV2` 엔티티 생성
- [x] `SummaryYoutubeVideoScriptV2Repository` 생성
- [x] 새로운 스키마에 맞춘 데이터 매핑 로직 구현

### 8.3 서비스 로직
- [x] `SummaryGenerateV2Service` 생성
- [x] 기존 요약 액션 로직을 새로운 엔티티에 맞춰 수정
- [x] `SummaryDataV2Service` 생성
- [x] CRUD 작업 로직 구현

### 8.4 컨트롤러
- [x] `SummaryUnifiedV2Controller` 생성
- [x] `SummaryDataV2Controller` 생성
- [x] 기존 엔드포인트 구조 유지
- [x] 새로운 DTO 및 스키마 적용

### 8.5 DTO 및 검증
- [x] 새로운 엔티티에 맞춘 DTO 생성
- [x] Zod 스키마 업데이트
- [x] 입력 데이터 검증 로직 구현

### 8.6 구현 완료 상태 ✅
- [x] **모든 TODO 항목 완료!**
- [x] **모듈 정상 빌드 및 실행**
- [x] **API 엔드포인트 정상 작동**
- [x] **데이터베이스 연동 완료**
- [x] **Swagger 문서 접근 가능**

**🎉 YouTube Summarizer V2 모듈 구현 완료! 🎉**

모든 요구사항이 성공적으로 구현되었으며, 시스템이 정상적으로 작동하고 있습니다.
