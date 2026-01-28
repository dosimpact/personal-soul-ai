# Qdrant 기본 동작 테스트 기능 SRD

## 1. 서론 (Introduction)

### 1.1 목적 (Purpose)
- 본 문서는 Qdrant 벡터 데이터베이스의 기본 동작들을 테스트하고 검증할 수 있는 NestJS 기반 백엔드 서비스의 요구사항을 정의합니다. 
- 개발자들이 Qdrant의 핵심 기능들을 체계적으로 테스트하고 학습할 수 있는 환경을 제공하는 것이 목표입니다.

### 1.2 범위 (Scope)
- Qdrant SDK (package name : @qdrant/js-client-rest) 설치 및 NestJS 모듈 통합  
- Qdrant 데이터베이스 연결 및 헬스 체크  
- 콜렉션 관리 및 검색 기능
- 벡터 데이터의 CRUD 작업
- OpenAI 임베딩 모델을 통한 벡터 생성
- 페이징 및 필터링을 포함한 고급 검색 기능

## 2. 전반적인 설명 (Overall Description)

### 2.1 제품 관점 (Product Perspective)
Qdrant 벡터 데이터베이스의 기본 동작을 테스트할 수 있는 독립적인 NestJS 모듈로, 벡터 데이터베이스의 핵심 개념과 API 사용법을 학습하고 검증할 수 있는 환경을 제공합니다.

### 2.2 제품 기능 (Product Functions)
- Qdrant 서버 연결 및 상태 모니터링
- 콜렉션 생성, 조회, 삭제
- 벡터 데이터의 삽입, 업데이트, 삭제, 검색
- 페이로드 기반 필터링 및 페이징
- OpenAI 임베딩 모델을 통한 텍스트 벡터화
- 벡터 유사도 검색 및 결과 정렬

### 2.3 사용자 특성 (User Characteristics)
- 백엔드 개발자
- 벡터 데이터베이스 학습자
- AI/ML 서비스 개발자
- Qdrant 기능 테스트가 필요한 QA 엔지니어

### 2.4 제약사항 (Constraints)
- Qdrant 서버가 실행 중이어야 함
- OpenAI API 키가 필요함
- NestJS 환경에서 동작해야 함
- 벡터 차원은 OpenAI 모델에 따라 고정됨

## 3. 시스템 요구사항 (System Requirements)

### 3.1 기능 요구사항 (Functional Requirements)

#### FR-1: Qdrant 연결 관리
- Qdrant 서버에 연결하고 연결 상태를 확인할 수 있어야 함
- 연결 실패 시 적절한 에러 메시지를 제공해야 함

#### FR-2: 콜렉션 관리
- 기존 콜렉션 목록을 조회할 수 있어야 함
- 콜렉션 정보(이름, 벡터 차원, 거리 메트릭 등)를 확인할 수 있어야 함

#### FR-3: 벡터 데이터 검색
- 페이로드 필터를 사용한 벡터 검색이 가능해야 함
- 검색 결과에 대한 페이징 처리가 가능해야 함
- 검색 결과 수 제한 설정이 가능해야 함

#### FR-4: 벡터 데이터 삭제
- ID를 기반으로 특정 벡터를 삭제할 수 있어야 함
- 삭제 성공/실패 여부를 명확히 알 수 있어야 함

#### FR-5: 벡터 데이터 업서트
- ID를 기반으로 벡터 데이터를 삽입하거나 업데이트할 수 있어야 함
- 기존 데이터가 있으면 업데이트, 없으면 삽입하는 로직이 구현되어야 함

#### FR-6: OpenAI 임베딩 생성
- 텍스트 입력을 받아 OpenAI 임베딩 모델을 통해 벡터를 생성할 수 있어야 함
- 생성된 벡터의 차원과 정규화 상태를 확인할 수 있어야 함

## 4. 사용 사례 시나리오 (Use Case Scenarios)

### 4.1 Qdrant DB 연결 헬스 체크

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** Qdrant 서버의 연결 상태를 확인할 수 있어야, **so that** 서비스가 정상적으로 동작하는지 검증할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 헬스 체크 API를 호출한다.
- **흐름 2**: 시스템이 Qdrant 서버에 연결을 시도한다.
- **흐름 3**: 연결 성공 시 서버 정보와 상태를 반환한다.
- **흐름 4**: 연결 실패 시 적절한 에러 메시지를 반환한다.

### 4.2 Qdrant 콜렉션 검색

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** Qdrant에 존재하는 모든 콜렉션을 조회할 수 있어야, **so that** 현재 데이터베이스 구조를 파악할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 콜렉션 목록 조회 API를 호출한다.
- **흐름 2**: 시스템이 Qdrant에서 모든 콜렉션 정보를 조회한다.
- **흐름 3**: 각 콜렉션의 이름, 벡터 차원, 거리 메트릭 등의 정보를 반환한다.

### 4.3 Qdrant 테이블 검색 with 페이로드 필터, limit, pagination

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** 페이로드 필터를 사용하여 벡터를 검색하고 페이징과 제한을 적용할 수 있어야, **so that** 대용량 데이터에서 효율적으로 원하는 결과를 찾을 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 검색 조건(필터, limit, offset)을 포함한 검색 API를 호출한다.
- **흐름 2**: 시스템이 페이로드 필터를 적용하여 벡터를 검색한다.
- **흐름 3**: 검색 결과에 limit과 offset을 적용하여 페이징된 결과를 반환한다.
- **흐름 4**: 전체 결과 수와 현재 페이지 정보를 함께 반환한다.

### 4.4 Qdrant delete by id

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** 특정 ID의 벡터를 삭제할 수 있어야, **so that** 불필요한 데이터를 정리할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 삭제할 벡터의 ID를 포함한 삭제 API를 호출한다.
- **흐름 2**: 시스템이 해당 ID의 벡터가 존재하는지 확인한다.
- **흐름 3**: 벡터가 존재하면 삭제하고 성공 메시지를 반환한다.
- **흐름 4**: 벡터가 존재하지 않으면 적절한 에러 메시지를 반환한다.

### 4.5 Qdrant upsert by id

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** ID를 기반으로 벡터를 삽입하거나 업데이트할 수 있어야, **so that** 데이터의 일관성을 유지하면서 효율적으로 데이터를 관리할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 벡터 데이터와 ID를 포함한 upsert API를 호출한다.
- **흐름 2**: 시스템이 해당 ID의 벡터가 존재하는지 확인한다.
- **흐름 3**: 벡터가 존재하면 기존 데이터를 업데이트한다.
- **흐름 4**: 벡터가 존재하지 않으면 새로운 데이터를 삽입한다.
- **흐름 5**: 작업 결과와 함께 성공 메시지를 반환한다.

### 4.6 OpenAI 임베딩 백터 모델 호출

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** 텍스트를 OpenAI 임베딩 모델을 통해 벡터로 변환할 수 있어야, **so that** Qdrant에 저장할 수 있는 벡터 데이터를 생성할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
- **흐름 1**: 사용자가 텍스트와 임베딩 모델 정보를 포함한 API를 호출한다.
- **흐름 2**: 시스템이 OpenAI API를 호출하여 텍스트를 벡터로 변환한다.
- **흐름 3**: 생성된 벡터의 차원과 정규화 상태를 확인한다.
- **흐름 4**: 벡터 데이터와 메타데이터를 함께 반환한다.

## 5. 데이터베이스 설계 (Database Schema Design)

### 5.1 Qdrant 콜렉션 구조
```
Collection: test_vectors
- Vector dimension: 1536 (OpenAI text-embedding-ada-002 기준)
- Distance metric: Cosine
- Payload fields:
  - id: string (고유 식별자)
  - text: string (원본 텍스트)
  - category: string (카테고리)
  - created_at: timestamp (생성 시간)
  - updated_at: timestamp (수정 시간)
```

### 5.2 시스템 설정 테이블 (선택사항)
```sql
CREATE TABLE qdrant_settings (
    id SERIAL PRIMARY KEY,
    collection_name VARCHAR(255) NOT NULL,
    vector_dimension INTEGER NOT NULL,
    distance_metric VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 6. API 설계 (API Specification)

### 6.1 헬스 체크 API
```
GET /api/qdrant/health
Response: {
    "status": "success",
    "data": {
        "connected": true,
        "server_info": {
            "version": "1.7.0",
            "uptime": "2h 30m"
        }
    }
}
```

### 6.2 콜렉션 목록 조회 API
```
GET /api/qdrant/collections
Response: {
    "status": "success",
    "data": [
        {
            "name": "test_vectors",
            "vector_size": 1536,
            "distance": "Cosine",
            "points_count": 1000
        }
    ]
}
```

### 6.3 벡터 검색 API
```
POST /api/qdrant/search
Request: {
    "collection_name": "test_vectors",
    "query_vector": [0.1, 0.2, ...],
    "limit": 10,
    "offset": 0,
    "filters": {
        "category": "technology"
    }
}
Response: {
    "status": "success",
    "data": {
        "results": [...],
        "total": 100,
        "page": 1,
        "per_page": 10
    }
}
```

### 6.4 벡터 삭제 API
```
DELETE /api/qdrant/vectors/{id}
Response: {
    "status": "success",
    "message": "Vector deleted successfully"
}
```

### 6.5 벡터 업서트 API
```
PUT /api/qdrant/vectors/{id}
Request: {
    "vector": [0.1, 0.2, ...],
    "payload": {
        "text": "Sample text",
        "category": "technology"
    }
}
Response: {
    "status": "success",
    "message": "Vector upserted successfully",
    "data": {
        "id": "vector_123",
        "operation": "inserted"
    }
}
```

### 6.6 OpenAI 임베딩 생성 API
```
POST /api/qdrant/embed
Request: {
    "text": "Sample text for embedding",
    "model": "text-embedding-ada-002"
}
Response: {
    "status": "success",
    "data": {
        "vector": [0.1, 0.2, ...],
        "dimension": 1536,
        "model": "text-embedding-ada-002"
    }
}
```

## 7. Nest.js 아키텍처 설계 (Nest.js Architecture Design)

### 7.1 주요 모듈 (Core Modules)

#### QdrantModule
- Qdrant 클라이언트 설정 및 연결 관리
- 콜렉션 관리 및 CRUD 작업
- 벡터 검색 및 필터링

#### OpenAIModule
- OpenAI API 클라이언트 설정
- 텍스트 임베딩 생성
- 모델별 설정 관리

### 7.2 컨트롤러 (Controllers)

#### QdrantController
- `/api/qdrant/health` - 헬스 체크
- `/api/qdrant/collections` - 콜렉션 목록
- `/api/qdrant/search` - 벡터 검색
- `/api/qdrant/vectors/{id}` - 벡터 CRUD

#### EmbeddingController
- `/api/qdrant/embed` - 임베딩 생성

### 7.3 서비스 (Services)

#### QdrantService
- Qdrant 클라이언트 초기화 및 연결 관리
- 콜렉션 CRUD 작업
- 벡터 검색 및 필터링 로직
- 페이징 및 정렬 처리

#### OpenAIService
- OpenAI API 호출 및 응답 처리
- 텍스트 전처리 및 후처리
- 에러 핸들링 및 재시도 로직

#### VectorProcessingService
- 벡터 데이터 검증 및 정규화
- 페이로드 필터 파싱 및 적용
- 검색 결과 포맷팅

## 8. 구현 TODO 체크리스트

### 8.1 프로젝트 설정
- [ ] Qdrant SDK 설치 (`@qdrant/js-client-rest`)
- [ ] NestJS Qdrant 모듈 생성 또는 기존 모듈 통합
- [ ] 환경 변수 설정 (Qdrant URL, OpenAI API Key)
- [ ] 의존성 설치 및 설정

### 8.2 모듈 구조 생성
- [ ] QdrantModule 생성
- [ ] OpenAIModule 생성
- [ ] 공통 인터페이스 및 DTO 정의
- [ ] 에러 핸들링 유틸리티 생성

### 8.3 서비스 구현
- [ ] QdrantService 구현 (연결, CRUD, 검색)
- [ ] OpenAIService 구현 (임베딩 생성)
- [ ] VectorProcessingService 구현 (데이터 처리)
- [ ] 단위 테스트 작성

### 8.4 컨트롤러 구현
- [ ] QdrantController 구현 (6개 엔드포인트)
- [ ] EmbeddingController 구현
- [ ] 요청/응답 DTO 정의
- [ ] 유효성 검증 파이프 적용

### 8.5 데이터베이스 연동
- [ ] Qdrant 클라이언트 설정
- [ ] 테스트 콜렉션 생성
- [ ] 샘플 데이터 삽입
- [ ] 연결 테스트

### 8.6 API 테스트
- [ ] Postman 컬렉션 생성
- [ ] 각 엔드포인트별 테스트 케이스 작성
- [ ] 에러 케이스 테스트
- [ ] 성능 테스트 (대용량 데이터)

### 8.7 문서화
- [ ] API 문서 작성 (Swagger/OpenAPI)
- [ ] 사용 예제 및 가이드 작성
- [ ] README 파일 업데이트
- [ ] 배포 가이드 작성

### 8.8 배포 및 모니터링
- [ ] Docker 컨테이너화
- [ ] 환경별 설정 분리
- [ ] 로깅 및 모니터링 설정
- [ ] 헬스 체크 엔드포인트 연동


## 9.구현 지침  
- 설치 명령어 : pnpm 
- 반드시 새로운 모듈로 만들것. 기존 모듈과 격리된 환경.