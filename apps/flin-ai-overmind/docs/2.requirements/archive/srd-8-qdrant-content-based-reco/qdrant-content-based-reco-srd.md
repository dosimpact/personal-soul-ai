# Qdrant 콘텐츠 기반 추천 시스템 SRD

## 1. 서론 (Introduction)

### 1.1 목적 (Purpose)
본 문서는 YouTube 스크립트의 요약된 아티클을 기반으로 벡터 임베딩을 생성하고, 임베딩 유사도에 따라 관련 콘텐츠를 추천하는 NestJS 기반 백엔드 서비스의 요구사항을 정의합니다. 사용자가 특정 YouTube 비디오와 유사한 콘텐츠를 효율적으로 발견할 수 있도록 하는 것이 목표입니다.

### 1.2 범위 (Scope)
- YouTube 비디오 ID를 통한 요약 정보 조회
- 요약된 아티클의 소제목 단위 청킹 처리
- OpenAI 임베딩 모델을 통한 벡터 생성
- Qdrant 벡터 데이터베이스에 임베딩 및 메타데이터 저장
- 벡터 유사도 기반 콘텐츠 추천 시스템
- YouTube 요약 테이블의 모든 메타정보를 페이로드로 활용

## 2. 전반적인 설명 (Overall Description)

### 2.1 제품 관점 (Product Perspective)
YouTube 스크립트 요약 데이터를 활용한 지능형 콘텐츠 추천 시스템으로, 벡터 유사도 기반의 정확한 콘텐츠 매칭을 통해 사용자에게 관련성 높은 YouTube 콘텐츠를 제공합니다.

### 2.2 제품 기능 (Product Functions)
- YouTube 비디오 ID 기반 요약 정보 조회
- 아티클 소제목 단위의 자동 청킹 및 분할
- OpenAI 임베딩 모델을 통한 고품질 벡터 생성
- Qdrant 벡터 데이터베이스 연동 및 관리
- 벡터 유사도 기반 콘텐츠 추천
- 메타데이터 기반 고급 필터링 및 검색

### 2.3 사용자 특성 (User Characteristics)
- 콘텐츠 추천 시스템 개발자
- YouTube 콘텐츠 분석가
- AI/ML 기반 추천 엔진 연구자
- 콘텐츠 큐레이션 서비스 제공자

### 2.4 제약사항 (Constraints)
- YouTube 요약 데이터가 사전에 존재해야 함
- OpenAI API 키 및 할당량 필요
- Qdrant 서버 실행 및 충분한 저장 공간 필요
- 벡터 차원은 OpenAI 모델에 따라 고정됨

## 3. 시스템 요구사항 (System Requirements)

### 3.1 기능 요구사항 (Functional Requirements)

#### FR-1: YouTube 요약 정보 조회
- YouTube 비디오 ID를 입력받아 해당 요약 정보를 조회할 수 있어야 함
- updatedBy 최신순으로 정렬된 요약 정보를 제공해야 함
- 요약 정보가 존재하지 않을 경우 적절한 에러 메시지를 제공해야 함

#### FR-2: 아티클 청킹 처리
- 요약된 아티클을 소제목 단위로 자동 청킹할 수 있어야 함
- 청킹 크기는 설정 가능해야 함
- 청킹된 각 세그먼트에 고유 식별자를 부여해야 함

#### FR-3: 임베딩 생성
- 각 청킹된 세그먼트에 대해 OpenAI 임베딩을 생성할 수 있어야 함
- 생성된 임베딩의 차원과 품질을 검증해야 함
- 임베딩 생성 실패 시 재시도 로직이 구현되어야 함

#### FR-4: Qdrant 데이터 저장
- 임베딩 벡터와 메타데이터를 Qdrant에 저장할 수 있어야 함
- YouTube 요약 테이블의 모든 메타정보를 페이로드로 포함해야 함
- 중복 저장 방지 및 업데이트 로직이 구현되어야 함

#### FR-5: 콘텐츠 추천
- 입력된 콘텐츠와 유사한 콘텐츠를 벡터 유사도 기반으로 추천할 수 있어야 함
- 추천 결과에 대한 유사도 점수를 제공해야 함
- 추천 결과 수와 필터링 옵션을 설정할 수 있어야 함

## 4. 사용 사례 시나리오 (Use Case Scenarios)

### 4.1 YouTube 비디오 ID 입력 및 요약 정보 조회

#### 사용자 스토리 (User Story)
**As a** 콘텐츠 분석가, **I want to** YouTube 비디오 ID를 입력하여 해당 콘텐츠의 요약 정보를 조회할 수 있어야, **so that** 콘텐츠 분석 및 추천 시스템 구축을 위한 기초 데이터를 확보할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 YouTube 비디오 ID를 포함한 API를 호출한다.
- **흐름 2**: 시스템이 데이터베이스에서 해당 비디오의 요약 정보를 조회한다.
- **흐름 3**: updatedBy 최신순으로 정렬된 요약 정보를 반환한다.
- **흐름 4**: 요약 정보가 없을 경우 적절한 에러 메시지를 반환한다.

### 4.2 요약 정보 청킹 및 임베딩 생성

#### 사용자 스토리 (User Story)
**As a** AI 엔지니어, **I want to** 요약된 아티클을 소제목 단위로 청킹하고 각 청킹에 대해 임베딩을 생성할 수 있어야, **so that** 벡터 데이터베이스에 저장할 수 있는 구조화된 데이터를 준비할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 시스템이 요약된 아티클을 소제목 단위로 분석하여 청킹한다.
- **흐름 2**: 각 청킹에 고유 식별자를 부여하고 메타데이터를 연결한다.
- **흐름 3**: OpenAI API를 호출하여 각 청킹에 대해 임베딩을 생성한다.
- **흐름 4**: 생성된 임베딩의 품질을 검증하고 정규화한다.

### 4.3 Qdrant에 임베딩 및 메타데이터 저장

#### 사용자 스토리 (User Story)
**As a** 데이터 엔지니어, **I want to** 생성된 임베딩과 YouTube 요약 테이블의 모든 메타정보를 Qdrant에 저장할 수 있어야, **so that** 벡터 유사도 검색을 위한 완전한 데이터셋을 구축할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 시스템이 임베딩 벡터와 메타데이터를 Qdrant 저장 형식으로 변환한다.
- **흐름 2**: YouTube 요약 테이블의 모든 필드를 페이로드로 포함하여 저장한다.
- **흐름 3**: 중복 데이터 검사 후 새로운 데이터를 삽입하거나 기존 데이터를 업데이트한다.
- **흐름 4**: 저장 성공/실패 여부와 저장된 데이터 수를 반환한다.

### 4.4 벡터 유사도 기반 콘텐츠 추천

#### 사용자 스토리 (User Story)
**As a** 사용자, **I want to** 특정 콘텐츠와 유사한 YouTube 콘텐츠를 추천받을 수 있어야, **so that** 관심 있는 관련 콘텐츠를 효율적으로 발견할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 추천 기준이 될 콘텐츠 ID나 텍스트를 입력한다.
- **흐름 2**: 시스템이 입력된 콘텐츠에 대한 임베딩을 생성하거나 기존 임베딩을 조회한다.
- **흐름 3**: Qdrant에서 벡터 유사도 기반으로 유사한 콘텐츠를 검색한다.
- **흐름 4**: 유사도 점수와 함께 추천 결과를 반환한다.

## 5. 데이터베이스 설계 (Database Schema Design)

### 5.1 YouTube 요약 테이블 (기존)
```sql
-- summary_data_youtube_video_script 테이블 구조
CREATE TABLE summary_data_youtube_video_script (
    id SERIAL PRIMARY KEY,
    video_id VARCHAR(255) NOT NULL,
    title TEXT,
    summary TEXT,
    article TEXT,
    prompt_version VARCHAR(100),
    updated_by VARCHAR(255),
    updated_at TIMESTAMP,
    created_at TIMESTAMP,
    -- 기타 메타데이터 필드들
);
```

### 5.2 Qdrant 콜렉션 구조
```
Collection: youtube_content_embeddings
- Vector dimension: 1536 (OpenAI text-embedding-ada-002 기준)
- Distance metric: Cosine
- Payload fields:
  - chunk_id: string (청킹 고유 식별자)
  - video_id: string (YouTube 비디오 ID)
  - chunk_text: string (청킹된 텍스트 내용)
  - chunk_index: integer (청킹 순서)
  - title: string (비디오 제목)
  - summary: string (요약 내용)
  - article: string (전체 아티클)
  - prompt_version: string (프롬프트 버전)
  - updated_by: string (업데이트 담당자)
  - updated_at: timestamp (업데이트 시간)
  - created_at: timestamp (생성 시간)
  - category: string (카테고리, 추출 가능한 경우)
  - tags: array (태그 배열, 추출 가능한 경우)
```

### 5.3 청킹 메타데이터 테이블 (선택사항)
```sql
CREATE TABLE content_chunks (
    id SERIAL PRIMARY KEY,
    video_id VARCHAR(255) NOT NULL,
    chunk_id VARCHAR(255) UNIQUE NOT NULL,
    chunk_text TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    embedding_status VARCHAR(50) DEFAULT 'pending',
    qdrant_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 6. API 설계 (API Specification)

### 6.1 YouTube 요약 정보 조회 API
```
GET /api/content-reco/youtube-summary/{videoId}
Response: {
    "status": "success",
    "data": {
        "video_id": "dQw4w9WgXcQ",
        "title": "Sample Video Title",
        "summary": "Video summary...",
        "article": "Full article content...",
        "prompt_version": "v1.0",
        "updated_by": "system",
        "updated_at": "2024-01-01T00:00:00Z",
        "created_at": "2024-01-01T00:00:00Z"
    }
}
```

### 6.2 콘텐츠 임베딩 생성 및 저장 API
```
POST /api/content-reco/process-video
Request: {
    "video_id": "dQw4w9WgXcQ",
    "chunk_size": 500,
    "overlap": 50
}
Response: {
    "status": "success",
    "data": {
        "video_id": "dQw4w9WgXcQ",
        "chunks_processed": 15,
        "embeddings_generated": 15,
        "qdrant_stored": 15,
        "processing_time": "2.5s"
    }
}
```

### 6.3 콘텐츠 추천 API
```
POST /api/content-reco/recommend
Request: {
    "content_id": "dQw4w9WgXcQ",
    "limit": 10,
    "similarity_threshold": 0.7,
    "filters": {
        "category": "technology",
        "date_range": "2024-01-01:2024-12-31"
    }
}
Response: {
    "status": "success",
    "data": {
        "query_content": {
            "video_id": "dQw4w9WgXcQ",
            "title": "Query Video Title"
        },
        "recommendations": [
            {
                "video_id": "abc123",
                "title": "Recommended Video 1",
                "similarity_score": 0.89,
                "chunk_matched": "technology section",
                "summary": "Video summary..."
            }
        ],
        "total_found": 25,
        "processing_time": "0.3s"
    }
}
```

### 6.4 청킹 상태 조회 API
```
GET /api/content-reco/chunks/{videoId}
Response: {
    "status": "success",
    "data": {
        "video_id": "dQw4w9WgXcQ",
        "total_chunks": 15,
        "processed_chunks": 15,
        "embedding_status": "completed",
        "chunks": [
            {
                "chunk_id": "chunk_001",
                "chunk_text": "First chunk content...",
                "chunk_index": 1,
                "embedding_status": "completed"
            }
        ]
    }
}
```

## 7. Nest.js 아키텍처 설계 (Nest.js Architecture Design)

### 7.1 주요 모듈 (Core Modules)

#### ContentRecommendationModule
- 콘텐츠 추천 시스템의 메인 모듈
- YouTube 요약 데이터 처리 및 청킹
- 임베딩 생성 및 Qdrant 저장 관리

#### YouTubeDataModule
- YouTube 요약 데이터 조회 및 관리
- 데이터베이스 연동 및 캐싱
- 데이터 검증 및 전처리

#### EmbeddingModule
- OpenAI 임베딩 모델 연동
- 텍스트 청킹 및 전처리
- 임베딩 품질 검증 및 정규화

#### QdrantModule
- Qdrant 벡터 데이터베이스 연동
- 벡터 저장, 검색, 관리
- 페이로드 메타데이터 관리

### 7.2 컨트롤러 (Controllers)

#### ContentRecommendationController
- `/api/content-reco/youtube-summary/{videoId}` - YouTube 요약 정보 조회
- `/api/content-reco/process-video` - 비디오 임베딩 처리
- `/api/content-reco/recommend` - 콘텐츠 추천
- `/api/content-reco/chunks/{videoId}` - 청킹 상태 조회

### 7.3 서비스 (Services)

#### ContentRecommendationService
- 전체 추천 시스템 워크플로우 관리
- 청킹, 임베딩, 저장 프로세스 조율
- 에러 핸들링 및 재시도 로직

#### YouTubeDataService
- YouTube 요약 데이터 조회 및 검증
- 데이터 정규화 및 전처리
- 캐싱 및 성능 최적화

#### ContentChunkingService
- 아티클 텍스트 청킹 처리
- 소제목 기반 세그먼트 분할
- 청킹 품질 및 일관성 보장

#### EmbeddingGenerationService
- OpenAI API 호출 및 응답 처리
- 임베딩 품질 검증 및 정규화
- 배치 처리 및 성능 최적화

#### QdrantStorageService
- 벡터 데이터 Qdrant 저장 및 관리
- 페이로드 메타데이터 구성
- 중복 방지 및 업데이트 로직

#### ContentRecommendationEngine
- 벡터 유사도 기반 추천 알고리즘
- 필터링 및 정렬 로직
- 추천 결과 품질 평가

## 8. 구현 TODO 체크리스트

### 8.1 프로젝트 설정 및 의존성
- [ ] Qdrant SDK 설치 (`@qdrant/js-client-rest`)
- [ ] OpenAI SDK 설치 (`openai`)
- [ ] NestJS 모듈 구조 설계
- [ ] 환경 변수 설정 (Qdrant URL, OpenAI API Key, DB 연결)

### 8.2 모듈 구조 생성
- [ ] ContentRecommendationModule 생성
- [ ] YouTubeDataModule 생성
- [ ] EmbeddingModule 생성
- [ ] QdrantModule 생성
- [ ] 공통 인터페이스 및 DTO 정의

### 8.3 서비스 구현
- [ ] YouTubeDataService 구현 (요약 데이터 조회)
- [ ] ContentChunkingService 구현 (텍스트 청킹)
- [ ] EmbeddingGenerationService 구현 (OpenAI 임베딩)
- [ ] QdrantStorageService 구현 (벡터 저장)
- [ ] ContentRecommendationEngine 구현 (추천 알고리즘)

### 8.4 컨트롤러 구현
- [ ] ContentRecommendationController 구현
- [ ] 요청/응답 DTO 정의
- [ ] 유효성 검증 파이프 적용
- [ ] 에러 핸들링 및 로깅

### 8.5 데이터베이스 연동
- [ ] YouTube 요약 테이블 연동
- [ ] Qdrant 콜렉션 생성 및 설정
- [ ] 샘플 데이터로 테스트
- [ ] 성능 최적화 및 인덱싱

### 8.6 청킹 및 임베딩 로직
- [ ] 소제목 기반 청킹 알고리즘 구현
- [ ] OpenAI 임베딩 API 연동
- [ ] 배치 처리 및 에러 핸들링
- [ ] 임베딩 품질 검증

### 8.7 추천 시스템 구현
- [ ] 벡터 유사도 계산 알고리즘
- [ ] 필터링 및 정렬 로직
- [ ] 추천 결과 품질 평가
- [ ] 성능 최적화

### 8.8 테스트 및 검증
- [ ] 단위 테스트 작성
- [ ] 통합 테스트 작성
- [ ] E2E 테스트 작성
- [ ] 성능 테스트 및 벤치마킹

### 8.9 API 문서화 및 테스트
- [ ] Swagger/OpenAPI 문서 생성
- [ ] Postman 컬렉션 작성
- [ ] API 사용 예제 및 가이드
- [ ] 테스트 시나리오 작성

### 8.10 배포 및 모니터링
- [ ] Docker 컨테이너화
- [ ] 환경별 설정 분리
- [ ] 로깅 및 모니터링 설정
- [ ] 헬스 체크 및 메트릭 수집

## 9.구현 지침  
- 설치 명령어 : pnpm 
- 반드시 새로운 모듈로 만들것. 기존 모듈과 격리된 환경.