# Qdrant 기본 동작 테스트 기능

## 개요

이 모듈은 Qdrant 벡터 데이터베이스의 기본 동작들을 테스트하고 검증할 수 있는 NestJS 기반 백엔드 서비스입니다.

## 기능

### 1. Qdrant 연결 관리
- Qdrant 서버 연결 및 상태 확인
- 헬스 체크 API

### 2. 콜렉션 관리
- 기존 콜렉션 목록 조회
- 콜렉션 정보 확인 (이름, 벡터 차원, 거리 메트릭 등)

### 3. 벡터 데이터 검색
- 페이로드 필터를 사용한 벡터 검색
- 페이징 및 제한 설정
- 검색 결과 정렬

### 4. 벡터 데이터 CRUD
- ID 기반 벡터 삭제
- ID 기반 벡터 업서트 (삽입/업데이트)

### 5. OpenAI 임베딩 생성
- 텍스트를 벡터로 변환
- OpenAI API 연동 (API 키가 있는 경우)

## API 엔드포인트

### 헬스 체크
```
GET /api/qdrant/health
```

### 콜렉션 목록 조회
```
GET /api/qdrant/collections
```

### 벡터 검색
```
POST /api/qdrant/search
```

### 벡터 삭제
```
DELETE /api/qdrant/vectors/{id}
```

### 벡터 업서트
```
PUT /api/qdrant/vectors/{id}
```

### 임베딩 생성
```
POST /api/qdrant/embed
```

## 환경 변수 설정

```bash
# Qdrant Configuration
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your_qdrant_api_key_here
QDRANT_COLLECTION_NAME=test_vectors
QDRANT_VECTOR_SIZE=1536

# OpenAI Configuration (optional)
OPENAI_API_KEY=your_openai_api_key_here
```

## 설치 및 실행

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 환경 변수 설정
`.env` 파일을 생성하고 위의 환경 변수들을 설정합니다.

### 3. Qdrant 서버 실행
```bash
# Docker를 사용하는 경우
docker run -p 6333:6333 qdrant/qdrant

# 또는 로컬에 설치된 Qdrant 서버 실행
```

### 4. 애플리케이션 실행
```bash
pnpm run start:dev
```

## 테스트

### Postman 컬렉션
`docs/3.requirements/srd-7-qdrant-basic/` 디렉토리에 Postman 컬렉션 파일이 포함되어 있습니다.

### 단위 테스트
```bash
pnpm run test
```

### E2E 테스트
```bash
pnpm run test:e2e
```

## 사용 예제

### 1. 헬스 체크
```bash
curl http://localhost:4000/api/qdrant/health
```

### 2. 콜렉션 목록 조회
```bash
curl http://localhost:4000/api/qdrant/collections
```

### 3. 벡터 검색
```bash
curl -X POST http://localhost:4000/api/qdrant/search \
  -H "Content-Type: application/json" \
  -d '{
    "collection_name": "test_vectors",
    "query_vector": [0.1, 0.2, 0.3],
    "limit": 10,
    "offset": 0
  }'
```

### 4. 벡터 업서트
```bash
curl -X PUT http://localhost:4000/api/qdrant/vectors/test_id \
  -H "Content-Type: application/json" \
  -d '{
    "vector": [0.1, 0.2, 0.3],
    "payload": {
      "text": "Sample text",
      "category": "technology"
    }
  }'
```

### 5. 임베딩 생성
```bash
curl -X POST http://localhost:4000/api/qdrant/embed \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Sample text for embedding",
    "model": "text-embedding-ada-002"
  }'
```

## 아키텍처

### 모듈 구조
- `QdrantBasicModule`: 메인 모듈
- `QdrantBasicController`: API 엔드포인트
- `QdrantBasicService`: 비즈니스 로직

### 의존성
- `@qdrant/js-client-rest`: Qdrant 클라이언트
- `@nestjs/config`: 환경 변수 관리
- `@nestjs/common`: NestJS 기본 기능

## 문제 해결

### Qdrant 연결 실패
1. Qdrant 서버가 실행 중인지 확인
2. `QDRANT_URL` 환경 변수가 올바른지 확인
3. 방화벽 설정 확인

### 임베딩 생성 실패
1. OpenAI API 키가 설정되어 있는지 확인
2. API 키의 할당량 확인
3. 네트워크 연결 상태 확인

## 기여

이 모듈은 독립적으로 설계되어 있어 기존 시스템에 영향을 주지 않습니다. 새로운 기능 추가나 수정 시 다음 사항을 고려해주세요:

1. 기존 모듈과의 의존성 최소화
2. 에러 핸들링 및 로깅 추가
3. 단위 테스트 작성
4. API 문서 업데이트

## 라이선스

이 프로젝트는 기존 프로젝트의 라이선스를 따릅니다.
