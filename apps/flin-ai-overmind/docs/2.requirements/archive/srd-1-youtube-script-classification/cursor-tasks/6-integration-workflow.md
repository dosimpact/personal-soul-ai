# Task 6: 통합 워크플로우 구현

## 📋 개요
전체 분류 프로세스를 통합하는 메인 워크플로우 구현

## 🎯 목표
- 전체 분류 프로세스 통합
- 에러 처리 및 복구
- 진행 상황 모니터링
- 성능 최적화

## ✅ 체크리스트

### 6.1 메인 워크플로우 서비스 구현
- [x] `ClassificationWorkflowService` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/services/classification-workflow.service.ts`
  - 전체 분류 프로세스 조율
  - 단계별 진행 상황 관리

- [x] 워크플로우 메서드 구현
  - `executeClassification(videoId: string)` - 전체 분류 실행
  - `validatePrerequisites(videoId: string)` - 사전 조건 검증
  - `handleWorkflowError(error: Error, videoId: string)` - 에러 처리

### 6.2 단계별 프로세스 구현
- [x] 1단계: 스크립트 조회
  - Video ID 검증
  - 기존 스크립트 DB 조회
  - 스크립트 존재 여부 확인

- [x] 2단계: 카테고리 준비
  - 활성 카테고리 조회
  - 카테고리 메타데이터 준비
  - 분류 프롬프트 생성

- [x] 3단계: AI 분류 실행
  - 스크립트 청킹 (필요시)
  - GPT API 호출
  - 결과 통합

- [x] 4단계: 결과 저장
  - 분류 결과 검증
  - DB 저장
  - 성공 응답 생성

### 6.3 진행 상황 모니터링
- [x] 진행 상황 추적 시스템 구현
  - 파일 위치: `apps/flin-ai-overmind/src/services/progress-tracking.service.ts`
  - 실시간 진행률 업데이트
  - 단계별 상태 관리

- [x] 진행 상황 API 구현
  - `GET /api/classification/progress/{requestId}` - 진행 상황 조회
  - WebSocket 연결 (선택사항)
  - 진행 상황 알림

### 6.4 에러 처리 및 복구
- [x] 에러 처리 전략 구현
  - 단계별 에러 처리
  - 부분 실패 복구
  - 재시도 로직

- [x] 에러 타입별 처리
  - `SCRIPT_NOT_FOUND` - 스크립트 없음 처리
  - `API_CALL_FAILED` - API 호출 실패 처리
  - `TIMEOUT` - 타임아웃 처리
  - `DATABASE_ERROR` - DB 오류 처리

### 6.5 성능 최적화
- [x] 비동기 처리 최적화
  - 병렬 처리 가능한 단계 식별
  - Promise.all 활용
  - 메모리 사용량 최적화

- [x] 캐싱 전략 구현
  - 카테고리 데이터 캐싱
  - 중간 결과 캐싱
  - 캐시 무효화 전략

### 6.6 통합 컨트롤러 구현
- [x] `ClassificationWorkflowController` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/controllers/classification-workflow.controller.ts`
  - 통합 분류 API 엔드포인트
  - 진행 상황 조회 API

- [x] API 엔드포인트 구현
  - `POST /api/classification/workflow/execute` - 분류 워크플로우 실행
  - `GET /api/classification/workflow/progress/{requestId}` - 진행 상황 조회
  - `POST /api/classification/workflow/cancel/{requestId}` - 작업 취소

### 6.7 배치 처리 기능 (선택사항)
- [x] 배치 처리 서비스 구현
  - 파일 위치: `apps/flin-ai-overmind/src/services/batch-classification.service.ts`
  - 다중 Video ID 처리
  - 배치 진행 상황 관리

- [x] 배치 API 엔드포인트 구현
  - `POST /api/classification/workflow/batch` - 배치 분류 실행
  - `GET /api/classification/workflow/batch/{batchId}` - 배치 상태 조회

### 6.8 모니터링 및 로깅
- [x] 성능 모니터링 구현
  - 각 단계별 처리 시간 측정
  - 리소스 사용량 모니터링
  - 성능 지표 수집

- [x] 로깅 시스템 구현
  - 구조화된 로깅
  - 에러 로깅
  - 성능 로깅

### 6.9 독립 모듈 설정
- [x] `ClassificationWorkflowModule` 생성
  - 파일 위치: `apps/flin-ai-overmind/src/modules/classification-workflow.module.ts`
  - 서비스, 컨트롤러 등록
  - 다른 모듈들의 의존성 주입 (ScriptRetrievalModule, ClassificationModule, ClassificationResultModule)
  - 모듈 내부에서만 워크플로우 조율 로직 처리

- [x] 모듈 격리 원칙 적용
  - ClassificationWorkflowModule은 다른 기능 모듈들에만 의존
  - 직접적인 데이터베이스 접근 금지
  - 인터페이스를 통한 느슨한 결합
  - 사이드 이펙트 방지를 위한 순수 함수 사용
  - 워크플로우 상태 관리의 격리

- [x] 모듈 등록 및 설정
  - `app.module.ts`에 ClassificationWorkflowModule import
  - 모듈 간 의존성 순서 확인 (DatabaseModule → 기능 모듈들 → WorkflowModule)
  - 라우팅 설정 및 미들웨어 적용

## 🔧 구현 세부사항

### 파일 위치
- 워크플로우 서비스: `apps/flin-ai-overmind/src/services/classification-workflow.service.ts`
- 진행 상황 서비스: `apps/flin-ai-overmind/src/services/progress-tracking.service.ts`
- 배치 서비스: `apps/flin-ai-overmind/src/services/batch-classification.service.ts`
- 컨트롤러: `apps/flin-ai-overmind/src/controllers/classification-workflow.controller.ts`
- 모듈: `apps/flin-ai-overmind/src/modules/classification-workflow.module.ts`

### 주요 변경사항
- 통합 워크플로우 API 3개 엔드포인트 추가
- 배치 처리 API 2개 엔드포인트 추가
- 진행 상황 모니터링 시스템 구현
- 성능 최적화 및 에러 처리
- 독립적인 ClassificationWorkflowModule 생성
- 다른 기능 모듈들과의 느슨한 결합

### 테스트 방법
- [ ] 전체 워크플로우 실행 테스트
- [ ] 각 단계별 성공/실패 테스트
- [ ] 진행 상황 모니터링 테스트
- [ ] 에러 처리 및 복구 테스트
- [ ] 성능 테스트 (30초 이내 완료)
- [ ] 배치 처리 테스트

## 📝 참고 문서
- [user-stories.md](../user-stories.md) - US-2
- [acceptance-criteria.md](../acceptance-criteria.md) - AC-2.1~2.2, AC-3.1~3.2
- [technical-specs.md](../technical-specs.md) - 시스템 아키텍처 섹션 