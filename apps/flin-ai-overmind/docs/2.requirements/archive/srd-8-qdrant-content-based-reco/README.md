# Qdrant 콘텐츠 기반 추천 시스템

## 개요

이 모듈은 YouTube 스크립트의 요약된 아티클을 기반으로 벡터 임베딩을 생성하고, 임베딩 유사도에 따라 관련 콘텐츠를 추천하는 NestJS 기반 백엔드 서비스입니다.

## 핵심 기능

### 1. YouTube 요약 정보 조회
- YouTube 비디오 ID를 통한 요약 정보 조회
- updatedBy 최신순으로 정렬된 요약 정보 제공
- 데이터베이스 연동 및 에러 핸들링

### 2. 아티클 청킹 처리
- 요약된 아티클을 소제목 단위로 자동 청킹
- 설정 가능한 청킹 크기 및 오버랩
- 청킹 품질 검증 및 일관성 보장

### 3. OpenAI 임베딩 생성
- 각 청킹된 세그먼트에 대한 벡터 생성
- OpenAI API 연동 (API 키가 있는 경우)
- 더미 임베딩 생성 (테스트용)
- 임베딩 품질 검증 및 정규화

### 4. Qdrant 벡터 데이터베이스 연동
- 임베딩 벡터와 메타데이터 저장
- YouTube 요약 테이블의 모든 메타정보를 페이로드로 활용
- 벡터 유사도 기반 검색 및 추천

### 5. 콘텐츠 추천 시스템
- 벡터 유사도 기반 콘텐츠 추천
- 필터링 및 정렬 옵션
- 추천 결과 품질 평가

## API 엔드포인트

### YouTube 요약 정보 조회
```
GET /api/content-reco/youtube-summary/{videoId}
```

### 콘텐츠 임베딩 생성 및 저장
```
POST /api/content-reco/process-video
```

### 콘텐츠 추천
```
POST /api/content-reco/recommend
```

### 청킹 상태 조회
```
GET /api/content-reco/chunks/{videoId}
```

## 환경 변수 설정

```bash
# Content Recommendation Configuration
CONTENT_RECO_COLLECTION_NAME=youtube_content_embeddings
CONTENT_CHUNK_SIZE=500
CONTENT_CHUNK_OVERLAP=50
CONTENT_SIMILARITY_THRESHOLD=0.7

# Qdrant Configuration
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=your_qdrant_api_key_here
QDRANT_VECTOR_SIZE=1536

# OpenAI Configuration (optional)
OPENAI_API_KEY=your_openai_api_key_here
```

## 아키텍처

### 모듈 구조
- **ContentRecommendationModule**: 메인 모듈
- **ContentRecommendationController**: API 엔드포인트
- **ContentRecommendationService**: 메인 비즈니스 로직

### 서비스 구조
- **YouTubeDataService**: YouTube 요약 데이터 조회
- **ContentChunkingService**: 아티클 텍스트 청킹
- **EmbeddingGenerationService**: OpenAI 임베딩 생성
- **QdrantStorageService**: 벡터 데이터베이스 연동

### 데이터 흐름
1. YouTube 비디오 ID 입력
2. 요약 정보 조회 (updatedBy 최신순)
3. 아티클 소제목 단위 청킹
4. 각 청킹에 대한 임베딩 생성
5. Qdrant에 임베딩 + 메타데이터 저장
6. 벡터 유사도 기반 콘텐츠 추천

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

## 사용 예제

### 1. YouTube 요약 정보 조회
```bash
curl http://localhost:4000/api/content-reco/youtube-summary/dQw4w9WgXcQ
```

### 2. 비디오 임베딩 처리
```bash
curl -X POST http://localhost:4000/api/content-reco/process-video \
  -H "Content-Type: application/json" \
  -d '{
    "video_id": "dQw4w9WgXcQ",
    "chunk_size": 500,
    "overlap": 50
  }'
```

### 3. 콘텐츠 추천
```bash
curl -X POST http://localhost:4000/api/content-reco/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "content_id": "dQw4w9WgXcQ",
    "limit": 10,
    "similarity_threshold": 0.7
  }'
```

### 4. 청킹 상태 조회
```bash
curl http://localhost:4000/api/content-reco/chunks/dQw4w9WgXcQ
```

## 청킹 알고리즘

### 소제목 기반 청킹
- Markdown 헤더 (`##`, `###`, `####`) 패턴 인식
- 각 소제목 섹션을 개별 청킹으로 분할
- 청킹 크기 초과 시 추가 세분화

### 단순 텍스트 청킹
- 소제목이 없는 경우 사용
- 문장 경계를 고려한 자연스러운 분할
- 설정된 청킹 크기와 오버랩 적용

### 품질 검증
- 빈 청킹 검사
- 청킹 크기 제한 검사
- 일관성 및 가독성 보장

## 임베딩 생성

### OpenAI API 연동
- `text-embedding-ada-002` 모델 사용
- 1536 차원 벡터 생성
- 자동 정규화 및 품질 검증

### 더미 임베딩 (테스트용)
- OpenAI API 키가 없는 경우 사용
- 랜덤 벡터 생성 및 정규화
- 실제 API와 동일한 차원 유지

### 배치 처리
- 여러 청킹을 동시에 처리
- 에러 핸들링 및 재시도 로직
- 성능 최적화

## Qdrant 연동

### 콜렉션 구조
```
Collection: youtube_content_embeddings
- Vector dimension: 1536
- Distance metric: Cosine
- Payload fields: 모든 YouTube 요약 메타데이터
```

### 메타데이터 저장
- 청킹 정보 (ID, 텍스트, 인덱스)
- 비디오 정보 (ID, 제목, 요약)
- 시스템 정보 (프롬프트 버전, 업데이트 시간)
- 카테고리 및 태그 (선택사항)

### 검색 및 추천
- 벡터 유사도 기반 검색
- 페이로드 필터링
- 페이징 및 정렬

## 성능 최적화

### 배치 처리
- 청킹 및 임베딩 생성의 배치 처리
- Qdrant 저장의 배치 업데이트
- 메모리 사용량 최적화

### 캐싱
- YouTube 요약 데이터 캐싱
- 임베딩 결과 캐싱
- 검색 결과 캐싱

### 에러 핸들링
- API 실패 시 재시도 로직
- 부분 실패 시 롤백 처리
- 상세한 로깅 및 모니터링

## 테스트

### 단위 테스트
```bash
pnpm run test
```

### E2E 테스트
```bash
pnpm run test:e2e
```

### 성능 테스트
- 대용량 데이터 처리 테스트
- 동시 요청 처리 테스트
- 메모리 사용량 모니터링

## 모니터링

### 로깅
- 구조화된 로그 출력
- 에러 및 경고 로그
- 성능 메트릭 로깅

### 헬스 체크
- Qdrant 연결 상태 확인
- OpenAI API 상태 확인
- 데이터베이스 연결 상태 확인

### 메트릭
- 처리 시간 측정
- 청킹 및 임베딩 성공률
- 추천 정확도 측정

## 문제 해결

### 일반적인 문제
1. **Qdrant 연결 실패**: 서버 상태 및 네트워크 확인
2. **OpenAI API 오류**: API 키 및 할당량 확인
3. **청킹 실패**: 텍스트 형식 및 청킹 설정 확인
4. **임베딩 품질 저하**: 모델 설정 및 텍스트 전처리 확인

### 디버깅 팁
- 상세한 로그 확인
- 단계별 처리 결과 검증
- 환경 변수 설정 확인
- 의존성 서비스 상태 확인

## 기여

이 모듈은 독립적으로 설계되어 있어 기존 시스템에 영향을 주지 않습니다. 새로운 기능 추가나 수정 시 다음 사항을 고려해주세요:

1. 기존 모듈과의 의존성 최소화
2. 에러 핸들링 및 로깅 추가
3. 단위 테스트 작성
4. API 문서 업데이트
5. 성능 최적화 고려

## 라이선스

이 프로젝트는 기존 프로젝트의 라이선스를 따릅니다.
