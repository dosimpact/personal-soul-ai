# Admin V2 어드민 페이지 SRD (Software Requirements Document)

## 1. 개요

### 1.1 목적
Postman 컬렉션에 정의된 백엔드 API를 Next.js 서버 액션으로 래핑한 Admin V2 서버 액션들을 활용하여 직관적이고 효율적인 어드민 페이지를 구축하는 것

### 1.2 범위
- AI 서비스 모니터링 및 관리
- YouTube 콘텐츠 수집 및 요약 관리
- 비디오 분류 및 카테고리 관리
- 벡터 데이터베이스 관리
- AI 생성 큐 관리
- 콘텐츠 발행 관리 (Notion, Ghost, Thread)

### 1.3 참조 문서
- Admin V2 서버 액션: `actions/admin-v2/`
- 기존 SRD: `admin-develop-action-plan.md`

## 2. 어드민 페이지 구조

### 2.1 왼쪽 패널 메뉴 구조

#### 2.1.1 대시보드 (Dashboard)
- **메뉴**: 대시보드
- **기능**: 전체 시스템 상태 요약, 주요 지표 표시
- **서버 액션**: `getAIServiceStatus`, `checkQdrantHealth`

#### 2.1.2 AI 서비스 관리 (AI Service Management)
- **메뉴**: AI 서비스
- **기능**: AI 서비스 상태 모니터링, 스트림 테스트, 헬스체크
- **서버 액션**: 
  - `getAIServiceStatus` - AI 서비스 상태 확인
  - `testStreamObject` - 스트림 객체 테스트
  - `checkAIServiceHealth` - AI 서비스 헬스체크
- **하위 메뉴**:
  - 상태 확인
  - 스트림 테스트
  - 헬스체크

#### 2.1.3 YouTube 콘텐츠 관리 (YouTube Content Management)
- **메뉴**: YouTube 관리
- **기능**: 스크립트 수집, 프레임 캡처, 비디오 정보 관리, 채널 관리, API 설정
- **서버 액션**: `youtube-collector-v2.action.ts` 전체 (25개 함수)
- **하위 메뉴**:
  - **스크립트 관리**:
    - `downloadScript` - 스크립트 다운로드
    - `collectAndSaveScript` - 스크립트 수집 및 저장
    - `getScript` - 스크립트 조회
    - `getScriptStatistics` - 스크립트 통계
    - `getAvailableLanguages` - 사용 가능한 언어
    - `convertScript` - 스크립트 변환
    - `searchScripts` - 스크립트 검색
  - **프레임 관리**:
    - `getThumbnailFrame` - 썸네일 프레임
    - `captureFrame` - 프레임 캡처
    - `getFrames` - 프레임 조회
    - `getFrameStatistics` - 프레임 통계
    - `getStorageUsage` - 저장소 사용량
    - `cleanupStorage` - 저장소 정리
  - **비디오 관리**:
    - `getVideoInfo` - 비디오 정보
    - `getVideoStatistics` - 비디오 통계
    - `searchVideos` - 비디오 검색
  - **채널 관리**:
    - `getChannelInfo` - 채널 정보
    - `getChannelVideos` - 채널 비디오
    - `getChannelStatistics` - 채널 통계
    - `searchChannels` - 채널 검색
  - **API 설정**:
    - `validateApiKey` - API 키 검증
    - `extractChannelId` - 채널 ID 추출
    - `getApiQuota` - API 할당량
    - `getApiStatus` - API 상태

#### 2.1.4 YouTube 요약 관리 (YouTube Summary Management)
- **메뉴**: 요약 관리
- **기능**: 비디오 요약 생성, 컬렉션 관리, 시드 데이터 관리, 카테고리 관리
- **서버 액션**: `youtube-summarizer.action.ts` 전체 (25개 함수)
- **하위 메뉴**:
  - **비디오 요약**:
    - `generateVideoSummary` - 비디오 요약 생성
  - **컬렉션 요약**:
    - `generateCollectionSummary` - 컬렉션 요약 생성
    - `getCollections` - 컬렉션 목록
    - `getCollection` - 컬렉션 조회
    - `deleteCollection` - 컬렉션 삭제
  - **시드 데이터 채널**:
    - `getSeedDataChannels` - 시드 데이터 채널 목록
    - `getActiveSeedDataChannels` - 활성 시드 데이터 채널
    - `getSeedDataChannel` - 시드 데이터 채널 조회
    - `getSeedDataChannelByUrl` - URL로 시드 데이터 채널 조회
    - `createSeedDataChannel` - 시드 데이터 채널 생성
    - `updateSeedDataChannel` - 시드 데이터 채널 수정
    - `updateSeedDataChannelByUrl` - URL로 시드 데이터 채널 수정
    - `createSeedDataChannelByUrl` - URL로 시드 데이터 채널 생성
    - `toggleSeedDataChannelActive` - 시드 데이터 채널 활성화 토글
    - `deleteSeedDataChannel` - 시드 데이터 채널 삭제
    - `deleteSeedDataChannelByUrl` - URL로 시드 데이터 채널 삭제

#### 2.1.5 분류 시스템 (Classification System)
- **메뉴**: 분류 시스템
- **기능**: 비디오 분류, 배치 처리, 워크플로우 관리, 카테고리 관리
- **서버 액션**: `classification.action.ts` 전체 (25개 함수)
- **하위 메뉴**:
  - **비디오 분류**:
    - `classifyVideo` - 비디오 분류
    - `getClassificationScript` - 분류 스크립트 조회
    - `checkScriptExists` - 스크립트 존재 확인
    - `checkScripts` - 스크립트 일괄 확인
  - **배치 분류**:
    - `batchClassifyVideos` - 비디오 배치 분류
  - **워크플로우**:
    - `executeWorkflow` - 워크플로우 실행
    - `getWorkflowProgress` - 워크플로우 진행 상황
    - `cancelWorkflow` - 워크플로우 취소
    - `executeBatchWorkflow` - 배치 워크플로우 실행
    - `getWorkflowStatistics` - 워크플로우 통계
    - `getAllWorkflowProgress` - 모든 워크플로우 진행 상황
  - **카테고리 관리**:
    - `getClassificationCategories` - 분류 카테고리 목록
    - `getClassificationCategory` - 분류 카테고리 조회
    - `createClassificationCategory` - 분류 카테고리 생성
    - `updateClassificationCategory` - 분류 카테고리 수정
    - `deleteClassificationCategory` - 분류 카테고리 삭제
    - `getCategoriesByLevel` - 레벨별 카테고리
    - `getCategoryHierarchy` - 카테고리 계층 구조
    - `searchCategories` - 카테고리 검색

#### 2.1.6 벡터 데이터베이스 (Vector Database)
- **메뉴**: 벡터 DB
- **기능**: Qdrant 벡터 DB 관리, 검색, 임베딩, 서비스 상태 확인
- **서버 액션**: `qdrant.action.ts` 전체 (7개 함수)
- **하위 메뉴**:
  - **헬스체크**:
    - `checkQdrantHealth` - Qdrant 헬스체크
  - **컬렉션 관리**:
    - `getQdrantCollections` - 컬렉션 목록
  - **벡터 검색**:
    - `searchQdrantVectors` - 벡터 검색
  - **벡터 관리**:
    - `deleteQdrantVector` - 벡터 삭제
    - `upsertQdrantVector` - 벡터 업서트
  - **임베딩 생성**:
    - `generateTextEmbedding` - 텍스트 임베딩 생성
  - **서비스 상태**:
    - `getQdrantServiceStatus` - Qdrant 서비스 상태

#### 2.1.7 AI 생성 큐 (AI Generation Queue)
- **메뉴**: 생성 큐
- **기능**: Ollama 생성 요청 관리, 큐 상태 모니터링, 서비스 상태 확인
- **서버 액션**: `ollama-queue.action.ts` 전체 (5개 함수)
- **하위 메뉴**:
  - **생성 요청**:
    - `generateOllamaContent` - Ollama 콘텐츠 생성 요청
  - **작업 상태**:
    - `getOllamaJobStatus` - Ollama 작업 상태
  - **큐 관리**:
    - `getOllamaQueueStatus` - Ollama 큐 상태
    - `cleanOllamaQueue` - Ollama 큐 정리
  - **서비스 상태**:
    - `getOllamaServiceStatus` - Ollama 서비스 상태

#### 2.1.8 콘텐츠 발행 (Content Publishing)
- **메뉴**: 콘텐츠 발행
- **기능**: Notion, Ghost, Thread 플랫폼 발행 관리, 서비스 상태 확인
- **서버 액션**: 
  - **Notion**: `notion-publisher.action.ts` (3개 함수)
    - `getNotionDatabaseList` - Notion 데이터베이스 목록
    - `createNotionPage` - Notion 페이지 생성
    - `getNotionServiceStatus` - Notion 서비스 상태
  - **Ghost**: `ghost-publisher.action.ts` (5개 함수)
    - `getGhostPosts` - Ghost 포스트 목록
    - `createGhostPost` - Ghost 포스트 생성
    - `updateGhostPost` - Ghost 포스트 수정
    - `deleteGhostPost` - Ghost 포스트 삭제
    - `getGhostServiceStatus` - Ghost 서비스 상태
  - **Thread**: `thread-publisher.action.ts` (5개 함수)
    - `createThread` - Thread 생성
    - `getThread` - Thread 조회
    - `deleteThread` - Thread 삭제
    - `getUserThreads` - 사용자 Thread 목록
    - `getThreadServiceStatus` - Thread 서비스 상태
- **하위 메뉴**:
  - Notion 발행
  - Ghost 발행
  - Thread 발행

#### 2.1.9 테스트 도구 (Test Tools)
- **메뉴**: 테스트 도구
- **기능**: 각 서버 액션의 기능 테스트
- **하위 메뉴**: 각 기능별 테스트 메뉴

## 3. App Router 파일 생성 계획

### 3.1 디렉터리 구조
```
app/[locale]/admin-v2/
├── layout.tsx                    # 어드민 V2 레이아웃
├── page.tsx                      # 대시보드 페이지
├── ai-service/
│   ├── page.tsx                  # AI 서비스 관리
│   ├── status/
│   │   └── page.tsx              # AI 서비스 상태
│   ├── stream-test/
│   │   └── page.tsx              # 스트림 테스트
│   └── health/
│       └── page.tsx              # AI 서비스 헬스체크
├── youtube-management/
│   ├── page.tsx                  # YouTube 관리 메인
│   ├── script/
│   │   ├── page.tsx              # 스크립트 관리
│   │   ├── download/
│   │   │   └── page.tsx          # 스크립트 다운로드
│   │   ├── collect/
│   │   │   └── page.tsx          # 스크립트 수집
│   │   ├── [video-id]/
│   │   │   └── page.tsx          # 스크립트 상세
│   │   ├── statistics/
│   │   │   └── page.tsx          # 스크립트 통계
│   │   ├── languages/
│   │   │   └── page.tsx          # 사용 가능한 언어
│   │   ├── convert/
│   │   │   └── page.tsx          # 스크립트 변환
│   │   └── search/
│   │       └── page.tsx          # 스크립트 검색
│   ├── frame/
│   │   ├── page.tsx              # 프레임 관리
│   │   ├── capture/
│   │   │   └── page.tsx          # 프레임 캡처
│   │   ├── thumbnail/
│   │   │   └── page.tsx          # 썸네일 생성
│   │   ├── [video-id]/
│   │   │   └── page.tsx          # 프레임 상세
│   │   ├── statistics/
│   │   │   └── page.tsx          # 프레임 통계
│   │   ├── storage/
│   │   │   ├── usage/
│   │   │   │   └── page.tsx      # 저장소 사용량
│   │   │   └── cleanup/
│   │   │       └── page.tsx      # 저장소 정리
│   ├── video/
│   │   ├── page.tsx              # 비디오 관리
│   │   ├── info/
│   │   │   └── page.tsx          # 비디오 정보
│   │   ├── [video-id]/
│   │   │   └── page.tsx          # 비디오 상세
│   │   ├── statistics/
│   │   │   └── page.tsx          # 비디오 통계
│   │   └── search/
│   │       └── page.tsx          # 비디오 검색
│   ├── channel/
│   │   ├── page.tsx              # 채널 관리
│   │   ├── info/
│   │   │   └── page.tsx          # 채널 정보
│   │   ├── [channel-id]/
│   │   │   └── page.tsx          # 채널 상세
│   │   ├── videos/
│   │   │   └── page.tsx          # 채널 비디오
│   │   ├── statistics/
│   │   │   └── page.tsx          # 채널 통계
│   │   └── search/
│   │       └── page.tsx          # 채널 검색
│   └── api/
│       ├── page.tsx              # API 설정
│       ├── validate-key/
│       │   └── page.tsx          # API 키 검증
│       ├── extract-channel-id/
│       │   └── page.tsx          # 채널 ID 추출
│       ├── quota/
│       │   └── page.tsx          # API 할당량
│       └── status/
│           └── page.tsx          # API 상태
├── summary-management/
│   ├── page.tsx                  # 요약 관리 메인
│   ├── video-summary/
│   │   └── page.tsx              # 비디오 요약
│   ├── collection-summary/
│   │   ├── page.tsx              # 컬렉션 요약
│   │   ├── [id]/
│   │   │   └── page.tsx          # 컬렉션 상세
│   │   └── create/
│   │       └── page.tsx          # 컬렉션 요약 생성
│   └── seed-data/
│       ├── page.tsx              # 시드 데이터 관리
│       ├── channels/
│       │   └── page.tsx          # 시드 데이터 채널
│       ├── [id]/
│       │   └── page.tsx          # 시드 데이터 채널 상세
│       ├── create/
│       │   └── page.tsx          # 시드 데이터 채널 생성
│       └── url/
│           └── page.tsx          # URL로 시드 데이터 채널 관리
├── classification/
│   ├── page.tsx                  # 분류 시스템 메인
│   ├── video-classification/
│   │   ├── page.tsx              # 비디오 분류
│   │   ├── [video-id]/
│   │   │   └── page.tsx          # 비디오 분류 상세
│   │   └── check/
│   │       └── page.tsx          # 스크립트 확인
│   ├── batch-classification/
│   │   └── page.tsx              # 배치 분류
│   ├── workflow/
│   │   ├── page.tsx              # 워크플로우 관리
│   │   ├── execute/
│   │   │   └── page.tsx          # 워크플로우 실행
│   │   ├── batch/
│   │   │   └── page.tsx          # 배치 워크플로우
│   │   ├── [request-id]/
│   │   │   └── page.tsx          # 워크플로우 상세
│   │   ├── progress/
│   │   │   └── page.tsx          # 워크플로우 진행 상황
│   │   └── statistics/
│   │       └── page.tsx          # 워크플로우 통계
│   └── categories/
│       ├── page.tsx              # 카테고리 관리
│       ├── [id]/
│       │   └── page.tsx          # 카테고리 상세
│       ├── create/
│       │   └── page.tsx          # 카테고리 생성
│       ├── level/
│       │   └── [level]/
│       │       └── page.tsx      # 레벨별 카테고리
│       ├── hierarchy/
│       │   └── page.tsx          # 카테고리 계층 구조
│       └── search/
│           └── page.tsx          # 카테고리 검색
├── vector-database/
│   ├── page.tsx                  # 벡터 DB 메인
│   ├── health/
│   │   └── page.tsx              # 헬스체크
│   ├── collections/
│   │   └── page.tsx              # 컬렉션 관리
│   ├── search/
│   │   └── page.tsx              # 벡터 검색
│   ├── vectors/
│   │   ├── page.tsx              # 벡터 관리
│   │   ├── [id]/
│   │   │   └── page.tsx          # 벡터 상세
│   │   ├── create/
│   │   │   └── page.tsx          # 벡터 생성
│   │   └── upsert/
│   │       └── page.tsx          # 벡터 업서트
│   ├── embedding/
│   │   └── page.tsx              # 임베딩 생성
│   └── status/
│       └── page.tsx              # 서비스 상태
├── generation-queue/
│   ├── page.tsx                  # 생성 큐 메인
│   ├── submit/
│   │   └── page.tsx              # 생성 요청 제출
│   ├── status/
│   │   └── [job-id]/
│   │       └── page.tsx          # 작업 상태
│   ├── queue-management/
│   │   ├── page.tsx              # 큐 관리
│   │   └── clean/
│   │       └── page.tsx          # 큐 정리
│   └── service-status/
│       └── page.tsx              # 서비스 상태
└── content-publishing/
    ├── page.tsx                  # 콘텐츠 발행 메인
    ├── notion/
    │   ├── page.tsx              # Notion 발행
    │   ├── databases/
    │   │   └── page.tsx          # 데이터베이스 목록
    │   ├── create-page/
    │   │   └── page.tsx          # 페이지 생성
    │   └── service-status/
    │       └── page.tsx          # 서비스 상태
    ├── ghost/
    │   ├── page.tsx              # Ghost 발행
    │   ├── posts/
    │   │   └── page.tsx          # 포스트 목록
    │   ├── create-post/
    │   │   └── page.tsx          # 포스트 생성
    │   ├── [post-id]/
    │   │   └── page.tsx          # 포스트 편집
    │   └── service-status/
    │       └── page.tsx          # 서비스 상태
    └── thread/
        ├── page.tsx              # Thread 발행
        ├── create-thread/
        │   └── page.tsx          # 스레드 생성
        ├── [thread-id]/
        │   └── page.tsx          # 스레드 상세
        ├── user-threads/
        │   └── page.tsx          # 사용자 스레드
        └── service-status/
            └── page.tsx          # 서비스 상태
```

## 4. Container 파일 생성 계획

### 4.1 디렉터리 구조
```
containers/admin-v2/
├── layout/
│   ├── AdminV2Layout.tsx         # 어드민 V2 레이아웃 컨테이너
│   ├── AdminV2Sidebar.tsx        # 왼쪽 사이드바
│   └── AdminV2Header.tsx         # 상단 헤더
├── dashboard/
│   ├── DashboardContainer.tsx     # 대시보드 메인 컨테이너
│   ├── SystemStatusWidget.tsx    # 시스템 상태 위젯
│   ├── QuickActionsWidget.tsx    # 빠른 액션 위젯
│   └── StatisticsWidget.tsx      # 통계 위젯
├── ai-service/
│   ├── AIServiceContainer.tsx    # AI 서비스 관리 컨테이너
│   ├── ServiceStatusWidget.tsx   # 서비스 상태 위젯
│   ├── StreamTestWidget.tsx      # 스트림 테스트 위젯
│   └── HealthCheckWidget.tsx     # 헬스체크 위젯
├── youtube-management/
│   ├── YouTubeManagementContainer.tsx # YouTube 관리 메인 컨테이너
│   ├── script/
│   │   ├── ScriptManagementWidget.tsx # 스크립트 관리 위젯
│   │   ├── ScriptDownloadWidget.tsx   # 스크립트 다운로드 위젯
│   │   ├── ScriptCollectWidget.tsx    # 스크립트 수집 위젯
│   │   ├── ScriptDetailWidget.tsx     # 스크립트 상세 위젯
│   │   ├── ScriptStatisticsWidget.tsx # 스크립트 통계 위젯
│   │   ├── ScriptLanguagesWidget.tsx  # 스크립트 언어 위젯
│   │   ├── ScriptConvertWidget.tsx    # 스크립트 변환 위젯
│   │   └── ScriptSearchWidget.tsx     # 스크립트 검색 위젯
│   ├── frame/
│   │   ├── FrameManagementWidget.tsx  # 프레임 관리 위젯
│   │   ├── FrameCaptureWidget.tsx     # 프레임 캡처 위젯
│   │   ├── ThumbnailWidget.tsx        # 썸네일 위젯
│   │   ├── FrameDetailWidget.tsx      # 프레임 상세 위젯
│   │   ├── FrameStatisticsWidget.tsx  # 프레임 통계 위젯
│   │   ├── StorageUsageWidget.tsx     # 저장소 사용량 위젯
│   │   └── StorageCleanupWidget.tsx   # 저장소 정리 위젯
│   ├── video/
│   │   ├── VideoManagementWidget.tsx  # 비디오 관리 위젯
│   │   ├── VideoInfoWidget.tsx        # 비디오 정보 위젯
│   │   ├── VideoDetailWidget.tsx      # 비디오 상세 위젯
│   │   ├── VideoStatisticsWidget.tsx  # 비디오 통계 위젯
│   │   └── VideoSearchWidget.tsx      # 비디오 검색 위젯
│   ├── channel/
│   │   ├── ChannelManagementWidget.tsx # 채널 관리 위젯
│   │   ├── ChannelInfoWidget.tsx       # 채널 정보 위젯
│   │   ├── ChannelDetailWidget.tsx     # 채널 상세 위젯
│   │   ├── ChannelVideosWidget.tsx     # 채널 비디오 위젯
│   │   ├── ChannelStatisticsWidget.tsx # 채널 통계 위젯
│   │   └── ChannelSearchWidget.tsx     # 채널 검색 위젯
│   └── api/
│       ├── ApiSettingsWidget.tsx       # API 설정 위젯
│       ├── ApiKeyValidationWidget.tsx  # API 키 검증 위젯
│       ├── ChannelIdExtractionWidget.tsx # 채널 ID 추출 위젯
│       ├── ApiQuotaWidget.tsx          # API 할당량 위젯
│       └── ApiStatusWidget.tsx         # API 상태 위젯
├── summary-management/
│   ├── SummaryManagementContainer.tsx # 요약 관리 메인 컨테이너
│   ├── VideoSummaryWidget.tsx         # 비디오 요약 위젯
│   ├── CollectionSummaryWidget.tsx    # 컬렉션 요약 위젯
│   ├── CollectionDetailWidget.tsx     # 컬렉션 상세 위젯
│   ├── CollectionCreateWidget.tsx     # 컬렉션 요약 생성 위젯
│   ├── SeedDataWidget.tsx             # 시드 데이터 위젯
│   ├── SeedDataChannelsWidget.tsx     # 시드 데이터 채널 위젯
│   ├── SeedDataChannelDetailWidget.tsx # 시드 데이터 채널 상세 위젯
│   ├── SeedDataChannelCreateWidget.tsx # 시드 데이터 채널 생성 위젯
│   └── SeedDataChannelUrlWidget.tsx   # URL로 시드 데이터 채널 관리 위젯
├── classification/
│   ├── ClassificationContainer.tsx    # 분류 시스템 메인 컨테이너
│   ├── VideoClassificationWidget.tsx  # 비디오 분류 위젯
│   ├── VideoClassificationDetailWidget.tsx # 비디오 분류 상세 위젯
│   ├── ScriptCheckWidget.tsx          # 스크립트 확인 위젯
│   ├── BatchClassificationWidget.tsx  # 배치 분류 위젯
│   ├── WorkflowWidget.tsx             # 워크플로우 위젯
│   ├── WorkflowExecuteWidget.tsx      # 워크플로우 실행 위젯
│   ├── WorkflowBatchWidget.tsx        # 배치 워크플로우 위젯
│   ├── WorkflowDetailWidget.tsx       # 워크플로우 상세 위젯
│   ├── WorkflowProgressWidget.tsx     # 워크플로우 진행 상황 위젯
│   ├── WorkflowStatisticsWidget.tsx   # 워크플로우 통계 위젯
│   ├── CategoryManagementWidget.tsx   # 카테고리 관리 위젯
│   ├── CategoryDetailWidget.tsx       # 카테고리 상세 위젯
│   ├── CategoryCreateWidget.tsx       # 카테고리 생성 위젯
│   ├── CategoryLevelWidget.tsx        # 레벨별 카테고리 위젯
│   ├── CategoryHierarchyWidget.tsx    # 카테고리 계층 구조 위젯
│   └── CategorySearchWidget.tsx       # 카테고리 검색 위젯
├── vector-database/
│   ├── VectorDatabaseContainer.tsx    # 벡터 DB 메인 컨테이너
│   ├── HealthCheckWidget.tsx          # 헬스체크 위젯
│   ├── CollectionManagementWidget.tsx # 컬렉션 관리 위젯
│   ├── VectorSearchWidget.tsx         # 벡터 검색 위젯
│   ├── VectorManagementWidget.tsx     # 벡터 관리 위젯
│   ├── VectorDetailWidget.tsx         # 벡터 상세 위젯
│   ├── VectorCreateWidget.tsx         # 벡터 생성 위젯
│   ├── VectorUpsertWidget.tsx         # 벡터 업서트 위젯
│   ├── EmbeddingWidget.tsx            # 임베딩 생성 위젯
│   └── ServiceStatusWidget.tsx        # 서비스 상태 위젯
├── generation-queue/
│   ├── GenerationQueueContainer.tsx   # 생성 큐 메인 컨테이너
│   ├── SubmitRequestWidget.tsx        # 생성 요청 제출 위젯
│   ├── JobStatusWidget.tsx            # 작업 상태 위젯
│   ├── QueueManagementWidget.tsx      # 큐 관리 위젯
│   ├── QueueCleanWidget.tsx           # 큐 정리 위젯
│   └── ServiceStatusWidget.tsx        # 서비스 상태 위젯
├── content-publishing/
│   ├── ContentPublishingContainer.tsx # 콘텐츠 발행 메인 컨테이너
│   ├── notion/
│   │   ├── NotionPublishingWidget.tsx # Notion 발행 위젯
│   │   ├── DatabaseListWidget.tsx     # 데이터베이스 목록 위젯
│   │   ├── CreatePageWidget.tsx       # 페이지 생성 위젯
│   │   └── ServiceStatusWidget.tsx    # 서비스 상태 위젯
│   ├── ghost/
│   │   ├── GhostPublishingWidget.tsx  # Ghost 발행 위젯
│   │   ├── PostsListWidget.tsx        # 포스트 목록 위젯
│   │   ├── CreatePostWidget.tsx       # 포스트 생성 위젯
│   │   ├── EditPostWidget.tsx         # 포스트 편집 위젯
│   │   └── ServiceStatusWidget.tsx    # 서비스 상태 위젯
│   └── thread/
│       ├── ThreadPublishingWidget.tsx # Thread 발행 위젯
│       ├── CreateThreadWidget.tsx     # 스레드 생성 위젯
│       ├── ThreadDetailWidget.tsx     # 스레드 상세 위젯
│       ├── UserThreadsWidget.tsx      # 사용자 스레드 위젯
│       └── ServiceStatusWidget.tsx    # 서비스 상태 위젯
├── elements/
│   ├── AdminDataGrid.tsx              # 공통 데이터 그리드
│   ├── AdminForm.tsx                  # 공통 폼 컴포넌트
│   ├── AdminModal.tsx                 # 공통 모달
│   ├── AdminNotification.tsx          # 공통 알림
│   ├── AdminLoading.tsx               # 공통 로딩
│   ├── AdminPagination.tsx            # 공통 페이지네이션
│   ├── AdminSearch.tsx                # 공통 검색
│   └── AdminFilter.tsx                # 공통 필터
├── hooks/
│   ├── useAdminAuth.ts                # 어드민 인증 훅
│   ├── useAdminData.ts                # 어드민 데이터 관리 훅
│   ├── useAdminForm.ts                # 어드민 폼 관리 훅
│   ├── useAdminNotification.ts        # 어드민 알림 훅
│   ├── useAdminPagination.ts          # 어드민 페이지네이션 훅
│   ├── useAdminSearch.ts              # 어드민 검색 훅
│   ├── useAdminFilter.ts              # 어드민 필터 훅
│   ├── useAdminWorkflow.ts            # 어드민 워크플로우 훅
│   └── useAdminStream.ts              # 어드민 스트림 훅
├── types/
│   ├── admin-v2.types.ts              # 어드민 V2 공통 타입
│   ├── dashboard.types.ts             # 대시보드 타입
│   ├── youtube.types.ts               # YouTube 관련 타입
│   ├── classification.types.ts        # 분류 관련 타입
│   ├── vector-db.types.ts             # 벡터 DB 타입
│   ├── generation-queue.types.ts      # 생성 큐 타입
│   ├── publishing.types.ts            # 발행 관련 타입
│   ├── workflow.types.ts              # 워크플로우 타입
│   └── stream.types.ts                # 스트림 타입
└── utils/
    ├── admin-v2.utils.ts              # 어드민 V2 공통 유틸리티
    ├── form-validation.utils.ts       # 폼 검증 유틸리티
    ├── data-transformation.utils.ts   # 데이터 변환 유틸리티
    ├── api-helpers.utils.ts           # API 헬퍼 유틸리티
    ├── ui-helpers.utils.ts            # UI 헬퍼 유틸리티
    ├── workflow.utils.ts              # 워크플로우 유틸리티
    ├── stream.utils.ts                # 스트림 유틸리티
    └── notification.utils.ts          # 알림 유틸리티
```

## 5. 기술 스택

### 5.1 프론트엔드
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Form Management**: React Hook Form + Zod
- **UI Components**: shadcn/ui
- **Data Fetching**: React Query (TanStack Query)
- **Package Manager**: pnpm

### 5.2 백엔드 연동
- **Server Actions**: Admin V2 서버 액션
- **API Base**: `process.env.FLIN_API_END_POINTS`
- **Error Handling**: Try-catch + 커스텀 에러 메시지

## 6. 구현 TODO 체크리스트

### 6.1 Phase 1: 기본 구조 및 레이아웃 (1-2주)
- [ ] `app/[locale]/admin-v2/` 디렉터리 생성
- [ ] `app/[locale]/admin-v2/layout.tsx` 생성
- [ ] `app/[locale]/admin-v2/page.tsx` (대시보드) 생성
- [ ] `containers/admin-v2/` 디렉터리 생성
- [ ] `containers/admin-v2/layout/` 디렉터리 및 컴포넌트 생성
- [ ] `containers/admin-v2/elements/` 공통 컴포넌트 생성
- [ ] `containers/admin-v2/hooks/` 공통 훅 생성
- [ ] `containers/admin-v2/types/` 공통 타입 정의
- [ ] `containers/admin-v2/utils/` 공통 유틸리티 생성

### 6.2 Phase 2: 핵심 기능 구현 (3-4주)
- [ ] AI 서비스 관리 페이지 및 컨테이너 구현
- [ ] YouTube 관리 페이지 및 컨테이너 구현
- [ ] 요약 관리 페이지 및 컨테이너 구현
- [ ] 분류 시스템 페이지 및 컨테이너 구현
- [ ] 벡터 데이터베이스 페이지 및 컨테이너 구현
- [ ] 생성 큐 페이지 및 컨테이너 구현
- [ ] 콘텐츠 발행 페이지 및 컨테이너 구현

### 6.3 Phase 3: 위젯 및 세부 기능 구현 (2-3주)
- [ ] 각 페이지별 위젯 컴포넌트 구현
- [ ] 데이터 그리드 및 폼 컴포넌트 구현
- [ ] 모달 및 알림 시스템 구현
- [ ] 로딩 및 에러 상태 처리 구현
- [ ] 워크플로우 및 스트림 처리 구현

### 6.4 Phase 4: 통합 및 테스트 (1-2주)
- [ ] 모든 페이지 간 네비게이션 연결
- [ ] 서버 액션과의 연동 테스트
- [ ] 반응형 디자인 검증
- [ ] 사용자 경험 개선

### 6.5 Phase 5: 최적화 및 배포 (1주)
- [ ] 성능 최적화
- [ ] 코드 품질 개선
- [ ] 문서화 완성
- [ ] 배포 준비

## 7. 위험 요소 및 대응 방안

### 7.1 위험 요소
- **R-001**: 복잡한 페이지 구조로 인한 개발 복잡성 증가
- **R-002**: 많은 위젯 컴포넌트로 인한 성능 이슈
- **R-003**: 서버 액션과의 연동 시 에러 처리 복잡성
- **R-004**: 워크플로우 및 스트림 처리의 복잡성

### 7.2 대응 방안
- **M-001**: 단계별 구현으로 복잡성 관리
- **M-002**: 컴포넌트 지연 로딩 및 메모이제이션 적용
- **M-003**: 통합된 에러 처리 시스템 구축
- **M-004**: 워크플로우 및 스트림 처리 전용 훅 및 유틸리티 개발

## 8. 결론

Admin V2 어드민 페이지는 기존 서버 액션을 활용하여 직관적이고 효율적인 관리 인터페이스를 제공하는 중요한 프로젝트입니다.

구현 시 고려해야 할 핵심 사항:
- **모듈화된 구조**: 각 기능별로 독립적인 페이지와 컨테이너 구성
- **재사용 가능한 컴포넌트**: 공통 요소들을 효율적으로 활용
- **사용자 경험**: 직관적인 네비게이션과 피드백 시스템
- **성능 최적화**: 대용량 데이터 처리 및 반응성 확보
- **워크플로우 지원**: 복잡한 분류 및 처리 워크플로우 관리
- **스트림 처리**: 실시간 데이터 스트림 처리 및 모니터링

이 계획서를 바탕으로 체계적이고 효율적인 어드민 페이지를 구축할 수 있을 것입니다.
