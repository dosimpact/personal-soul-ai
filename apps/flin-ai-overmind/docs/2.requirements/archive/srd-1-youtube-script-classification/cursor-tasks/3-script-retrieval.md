# Task 3: YouTube 스크립트 조회 기능 구현

## 📋 개요
YouTube Video ID를 입력받아 기존 DB에서 스크립트를 조회하고 존재 여부를 확인하는 기능 구현

## 🎯 목표
- YouTube Video ID 입력 검증
- 기존 스크립트 DB 조회
- 스크립트 존재 여부 확인
- 적절한 응답 및 에러 처리

## ✅ 체크리스트

### 3.1 스크립트 조회 서비스 구현
- [x] `ScriptRetrievalService` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/services/script-retrieval.service.ts`
  - 기존 스크립트 DB 조회 로직
  - Video ID 검증 로직

- [x] 스크립트 조회 메서드 구현
  - `getScriptByVideoId(videoId: string)` - Video ID로 스크립트 조회
  - `checkScriptExists(videoId: string)` - 스크립트 존재 여부 확인
  - `validateVideoId(videoId: string)` - Video ID 형식 검증

- [x] 기존 DB 연동
  - `raw_data_youtube_video_script` 테이블 조회
  - 스크립트 데이터 매핑
  - 에러 처리 및 로깅

### 3.2 스크립트 조회 컨트롤러 구현
- [x] `ScriptRetrievalController` 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/controllers/script-retrieval.controller.ts`
  - REST API 엔드포인트 구현
  - 요청/응답 DTO 정의

- [x] API 엔드포인트 구현
  - `GET /api/script-retrieval/{videoId}` - 스크립트 조회
  - `GET /api/script-retrieval/{videoId}/exists` - 존재 여부 확인
  - `POST /api/script-retrieval/check` - 배치 조회 (선택사항)

### 3.3 DTO 및 검증 구현
- [x] 스크립트 조회 DTO 클래스 생성
  - 파일 위치: `apps/flin-ai-overmind/src/dto/script-retrieval.dto.ts`
  - `ScriptRetrievalRequestDto`
  - `ScriptRetrievalResponseDto`
  - `ScriptExistsResponseDto`

- [x] Video ID 검증 스키마 정의
  - 11자리 영숫자 형식 검증
  - 특수문자 제한 검증
  - Zod 스키마 적용

- [ ] 검증 파이프 적용
  - 컨트롤러에 ZodValidationPipe 적용
  - 에러 메시지 한글화
  - 응답 포맷 표준화

### 3.4 스크립트 데이터 매핑
- [ ] 기존 스크립트 테이블 구조 분석
  - `raw_data_youtube_video_script` 테이블 스키마 확인
  - 필드 매핑 정의
  - 데이터 타입 변환

- [ ] 스크립트 데이터 변환 로직
  - 한국어/영어 스크립트 선택
  - 텍스트 전처리 (필요시)
  - 메타데이터 추출

### 3.5 에러 처리 및 로깅
- [ ] 에러 타입 정의
  - `INVALID_VIDEO_ID` - 잘못된 Video ID 형식
  - `SCRIPT_NOT_FOUND` - 스크립트 존재하지 않음
  - `DATABASE_ERROR` - 데이터베이스 오류

- [ ] 에러 처리 로직 구현
  - 적절한 HTTP 상태 코드 반환
  - 사용자 친화적 에러 메시지
  - 상세 로깅 (개발 환경)

- [ ] 성능 모니터링
  - 조회 시간 측정
  - 성능 지표 수집
  - 느린 쿼리 감지

### 3.6 캐싱 구현 (선택사항)
- [ ] Redis 캐싱 설정
  - 자주 조회되는 스크립트 캐싱
  - TTL 설정 (예: 1시간)
  - 캐시 무효화 전략

- [ ] 메모리 캐싱 구현
  - Node.js 메모리 캐시
  - LRU 캐시 알고리즘
  - 메모리 사용량 모니터링

### 3.7 독립 모듈 설정
- [x] `ScriptRetrievalModule` 생성
  - 파일 위치: `apps/flin-ai-overmind/src/modules/script-retrieval.module.ts`
  - 서비스, 컨트롤러 등록
  - DatabaseModule 의존성 주입 (기존 스크립트 테이블 접근용)
  - 모듈 내부에서만 스크립트 조회 로직 처리

- [x] 모듈 격리 원칙 적용
  - ScriptRetrievalModule은 DatabaseModule에만 의존
  - 기존 스크립트 테이블 접근을 위한 Repository 패턴 사용
  - 다른 모듈과의 직접적인 의존성 금지
  - 사이드 이펙트 방지를 위한 순수 함수 사용

- [x] 모듈 등록 및 설정
  - `app.module.ts`에 ScriptRetrievalModule import
  - 모듈 간 의존성 순서 확인
  - 라우팅 설정 및 미들웨어 적용

## 🔧 구현 세부사항

### 파일 위치
- 서비스: `apps/flin-ai-overmind/src/services/script-retrieval.service.ts`
- 컨트롤러: `apps/flin-ai-overmind/src/controllers/script-retrieval.controller.ts`
- DTO: `apps/flin-ai-overmind/src/dto/script-retrieval.dto.ts`
- 모듈: `apps/flin-ai-overmind/src/modules/script-retrieval.module.ts`

### 주요 변경사항
- 스크립트 조회 API 2개 엔드포인트 추가
- Video ID 검증 로직 구현
- 기존 스크립트 DB 연동
- 에러 처리 및 로깅 시스템
- 독립적인 ScriptRetrievalModule 생성
- DatabaseModule과의 느슨한 결합

### 테스트 방법
- [ ] 유효한 Video ID로 스크립트 조회 테스트
- [ ] 잘못된 Video ID 형식 테스트
- [ ] 존재하지 않는 스크립트 조회 테스트
- [ ] 데이터베이스 연결 오류 테스트
- [ ] 성능 테스트 (3초 이내 응답)

## 📝 참고 문서
- [user-stories.md](../user-stories.md) - US-1
- [acceptance-criteria.md](../acceptance-criteria.md) - AC-1.1~1.4
- [technical-specs.md](../technical-specs.md) - 입력 검증 섹션 