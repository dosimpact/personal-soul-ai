# Task 4: AI 분류 기능 구현

## 📋 개요
OpenAI GPT API를 활용하여 YouTube 스크립트를 3단계 카테고리로 자동 분류하는 AI 기능 구현

## 🎯 목표
- GPT API 연동 및 프롬프트 설계
- 스크립트 분류 로직 구현
- 청킹 알고리즘 구현
- 결과 통합 및 신뢰도 계산

## ✅ 체크리스트

### 4.1 OpenAI API 연동
- [x] OpenAI 클라이언트 설정
  - 파일 위치: `apps/flin-ai-overmind/src/services/openai.service.ts`
  - API 키 환경변수 설정
  - 모델 설정 및 타임아웃 구성

- [x] OpenAI 서비스 구현
  - `OpenAIService` 클래스 생성
  - API 호출 메서드 구현
  - 에러 처리 및 재시도 로직
  - 토큰 사용량 모니터링

### 4.2 분류 프롬프트 설계
- [ ] 프롬프트 템플릿 생성
  - 파일 위치: `apps/flin-ai-overmind/src/prompts/classification-prompt.ts`
  - 카테고리 체계 포함
  - 분류 규칙 정의
  - 응답 형식 지정

- [ ] 프롬프트 최적화
  - 한국어/영어 프롬프트 분리
  - 컨텍스트 길이 최적화
  - 분류 정확도 향상

### 4.3 분류 서비스 구현
- [x] `ClassificationService` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/services/classification.service.ts`
  - 메인 분류 로직 구현
  - 청킹 및 통합 로직

- [x] 분류 메서드 구현
  - `classifyScript(script: string, categories: Category[])` - 단일 스크립트 분류
  - `classifyChunk(chunk: string, categories: Category[])` - 청크 분류
  - `integrateResults(results: ChunkResult[])` - 결과 통합

### 4.4 청킹 알고리즘 구현
- [x] 청킹 설정 관리
  - 파일 위치: `apps/flin-ai-overmind/src/services/chunking.service.ts`
  - 설정 가능한 청크 크기
  - 문장 단위 분할 로직
  - 청크 간 겹침 처리

- [x] 청킹 서비스 구현
  - `ChunkingService` 클래스 생성
  - `chunkScript(script: string, config: ChunkingConfig)` 메서드
  - 청크 품질 검증
  - 청크 메타데이터 관리

### 4.5 결과 통합 알고리즘
- [ ] 다수결 통합 구현
  - 각 레벨별 투표 집계
  - 최다 득표 카테고리 선정
  - 동점 처리 로직

- [ ] 가중치 기반 통합 구현
  - 신뢰도 기반 가중치 계산
  - 청크별 영향도 조정
  - 최종 신뢰도 계산

### 4.6 분류 컨트롤러 구현
- [x] `ClassificationController` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/controllers/classification.controller.ts`
  - 분류 요청 API 엔드포인트
  - 진행 상황 모니터링

- [x] API 엔드포인트 구현
  - `POST /api/classification/classify` - 분류 요청
  - `GET /api/classification/status/{requestId}` - 진행 상황 조회
  - `POST /api/classification/batch` - 배치 분류 (선택사항)

### 4.7 DTO 및 검증 구현
- [x] 분류 DTO 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/dto/classification.dto.ts`
  - `ClassificationRequestDto`
  - `ClassificationResponseDto`
  - `ChunkResultDto`

- [x] 검증 스키마 정의
  - 스크립트 길이 검증
  - 카테고리 데이터 검증
  - 응답 형식 검증

### 4.8 성능 최적화
- [ ] 비동기 처리 구현
  - 청크별 병렬 분류
  - Promise.all을 활용한 동시 처리
  - 타임아웃 처리

- [ ] 캐싱 전략
  - 동일 스크립트 재분류 방지
  - 분류 결과 캐싱
  - 캐시 무효화 전략

### 4.9 에러 처리 및 로깅
- [ ] 에러 타입 정의
  - `API_CALL_FAILED` - GPT API 호출 실패
  - `TIMEOUT` - 분류 타임아웃
  - `INVALID_RESPONSE` - 잘못된 응답 형식

- [ ] 에러 처리 로직
  - API 호출 재시도
  - 부분 실패 처리
  - 사용자 친화적 에러 메시지

### 4.10 독립 모듈 설정
- [x] `ClassificationModule` 생성
  - 파일 위치: `apps/flin-ai-overmind/src/modules/classification.module.ts`
  - 서비스, 컨트롤러 등록
  - CategoryModule, DatabaseModule 의존성 주입
  - 모듈 내부에서만 AI 분류 로직 처리

- [x] 모듈 격리 원칙 적용
  - ClassificationModule은 CategoryModule, DatabaseModule에만 의존
  - OpenAI API 호출을 위한 별도 서비스 분리
  - 다른 모듈과의 직접적인 의존성 금지
  - 사이드 이펙트 방지를 위한 순수 함수 사용
  - 외부 API 호출의 격리 및 에러 처리

- [x] 모듈 등록 및 설정
  - `app.module.ts`에 ClassificationModule import
  - 모듈 간 의존성 순서 확인
  - 환경변수 설정 및 API 키 관리
  - 라우팅 설정 및 미들웨어 적용

## 🔧 구현 세부사항

### 파일 위치
- OpenAI 서비스: `apps/flin-ai-overmind/src/services/openai.service.ts`
- 분류 서비스: `apps/flin-ai-overmind/src/services/classification.service.ts`
- 청킹 서비스: `apps/flin-ai-overmind/src/services/chunking.service.ts`
- 컨트롤러: `apps/flin-ai-overmind/src/controllers/classification.controller.ts`
- 프롬프트: `apps/flin-ai-overmind/src/prompts/classification-prompt.ts`
- DTO: `apps/flin-ai-overmind/src/dto/classification.dto.ts`

### 주요 변경사항
- AI 분류 API 2개 엔드포인트 추가
- GPT API 연동 및 프롬프트 설계
- 청킹 알고리즘 구현
- 결과 통합 알고리즘 구현
- 성능 최적화 및 에러 처리
- 독립적인 ClassificationModule 생성
- CategoryModule, DatabaseModule과의 느슨한 결합

### 테스트 방법
- [ ] 단일 스크립트 분류 테스트
- [ ] 대용량 스크립트 청킹 테스트
- [ ] GPT API 호출 성공/실패 테스트
- [ ] 결과 통합 알고리즘 테스트
- [ ] 성능 테스트 (30초 이내 완료)
- [ ] 정확도 테스트 (80% 이상)

## 📝 참고 문서
- [user-stories.md](../user-stories.md) - US-5, US-6
- [acceptance-criteria.md](../acceptance-criteria.md) - AC-6.1~6.4, AC-7.1~7.3, AC-8.1~8.3
- [technical-specs.md](../technical-specs.md) - AI 분류 로직 섹션 