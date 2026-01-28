# YouTube Script Classification Module - SRD

## 📋 개요

YouTube Script Classification Module은 YouTube 비디오 스크립트를 AI 기반으로 자동 분류하는 시스템입니다. 이 모듈은 스크립트를 청킹하고, OpenAI API를 활용하여 카테고리를 분류하며, 워크플로우 기반의 비동기 처리를 지원합니다.

## 🎯 목표

- YouTube 스크립트의 자동 카테고리 분류
- 대용량 스크립트의 효율적인 청킹 처리
- 워크플로우 기반 비동기 분류 작업 관리
- 카테고리 계층 구조 관리 및 검색 기능

## 🏗️ 시스템 아키텍처

### 모듈 구조
```
ClassificationUnifiedModule
├── ClassificationUnifiedController (API 엔드포인트)
├── ClassificationService (비즈니스 로직)
├── CategoryService (카테고리 관리)
├── ScriptRetrievalService (스크립트 조회)
├── OpenAIService (AI 분류)
├── ChunkingService (텍스트 청킹)
└── ClassificationResultService (결과 관리)
```

### 데이터 모델
- **Category**: 3단계 계층 구조 (level_1, level_2, level_3)
- **ClassificationResult**: 분류 결과 및 청크별 상세 정보
- **SystemSetting**: 시스템 설정 관리

## 🔧 기능 요구사항

### 1. 스크립트 분류 기능
- **입력**: YouTube 비디오 ID (11자리)
- **처리**: 
  - 스크립트 텍스트 조회
  - 텍스트 청킹 (기본: 5000자, 겹침: 500자)
  - OpenAI API를 통한 청크별 분류
  - 투표 기반 결과 통합
- **출력**: 카테고리, 신뢰도, 처리시간, 청크별 결과

### 2. 배치 분류 기능
- **입력**: YouTube 비디오 ID 배열
- **처리**: 순차적 또는 병렬 분류
- **출력**: 성공/실패 목록 및 통계

### 3. 워크플로우 관리
- **비동기 실행**: 요청 수락 후 백그라운드 처리
- **진행상황 추적**: 실시간 진행률 및 상태 모니터링
- **우선순위 관리**: low, normal, high
- **작업 취소**: 진행 중인 작업 중단

### 4. 카테고리 관리
- **CRUD 작업**: 생성, 조회, 수정, 삭제
- **계층 구조**: 3단계 카테고리 시스템
- **검색 기능**: 키워드, 레벨별 필터링
- **활성화 관리**: 카테고리 활성/비활성 상태

### 5. 스크립트 조회
- **단일 조회**: 비디오 ID별 스크립트 조회
- **존재 여부 확인**: 스크립트 존재 여부만 확인
- **배치 조회**: 여러 비디오의 스크립트 일괄 확인

## 📊 API 엔드포인트

### 분류 관련
- `POST /api/classification/classify` - 단일 스크립트 분류
- `POST /api/classification/batch` - 배치 분류

### 워크플로우 관련
- `POST /api/classification/workflow/execute` - 워크플로우 실행
- `GET /api/classification/workflow/progress/:requestId` - 진행상황 조회
- `DELETE /api/classification/workflow/:requestId` - 워크플로우 취소
- `POST /api/classification/workflow/batch` - 배치 워크플로우
- `GET /api/classification/workflow/statistics` - 통계 조회

### 스크립트 관련
- `GET /api/classification/script/:videoId` - 스크립트 조회
- `GET /api/classification/script/:videoId/exists` - 존재 여부 확인
- `POST /api/classification/script/check` - 배치 스크립트 확인

### 카테고리 관련
- `GET /api/classification/categories` - 전체 카테고리 조회
- `GET /api/classification/categories/:id` - 특정 카테고리 조회
- `POST /api/classification/categories` - 카테고리 생성
- `PUT /api/classification/categories/:id` - 카테고리 수정
- `DELETE /api/classification/categories/:id` - 카테고리 삭제
- `GET /api/classification/categories/level/:level` - 레벨별 조회
- `GET /api/classification/categories/hierarchy` - 계층 구조 조회
- `GET /api/classification/categories/search` - 카테고리 검색

## 🔄 처리 흐름

### 1. 기본 분류 프로세스
```
1. 요청 검증 (videoId, 파라미터)
2. 기존 결과 확인 (forceReclassify=false인 경우)
3. 스크립트 조회 (YouTube API)
4. 카테고리 정보 로드
5. 텍스트 청킹 (설정된 크기로 분할)
6. 청크별 AI 분류 (OpenAI API)
7. 결과 통합 (투표 기반)
8. 결과 저장 (데이터베이스)
9. 응답 반환
```

### 2. 워크플로우 프로세스
```
1. 워크플로우 요청 수락 (202 Accepted)
2. requestId 생성 및 반환
3. 백그라운드 작업 시작
4. 진행상황 실시간 업데이트
5. 완료 시 결과 저장
6. 에러 발생 시 실패 상태 기록
```

## 📈 성능 요구사항

### 처리 성능
- **단일 분류**: 30초 이내 완료
- **배치 분류**: 100개 비디오 기준 10분 이내
- **워크플로우**: 동시 10개 작업 처리 가능

### 응답 시간
- **API 응답**: 10초 이내
- **진행상황 조회**: 1초 이내
- **카테고리 조회**: 500ms 이내

### 정확도
- **분류 정확도**: 85% 이상
- **신뢰도 임계값**: 0.8 이상

## 🛡️ 보안 및 에러 처리

### 에러 코드
- `INVALID_VIDEO_ID`: 잘못된 비디오 ID
- `SCRIPT_NOT_FOUND`: 스크립트 없음
- `API_CALL_FAILED`: 외부 API 호출 실패
- `CHUNKING_FAILED`: 텍스트 청킹 실패
- `DATABASE_ERROR`: 데이터베이스 오류

### 보안 요구사항
- 입력값 검증 (Zod 스키마)
- SQL Injection 방지 (TypeORM)
- API 키 보안 관리
- 로그 보안 (민감 정보 마스킹)

## 📊 모니터링 및 로깅

### 로깅
- 요청/응답 로그
- 에러 로그 (상세 스택 트레이스)
- 성능 메트릭 (처리 시간, 성공률)
- 워크플로우 진행상황 로그

### 모니터링
- API 응답 시간
- 분류 정확도
- 워크플로우 통계
- 시스템 리소스 사용량

## 🔧 기술 스택

### 백엔드
- **Framework**: NestJS
- **Database**: PostgreSQL (TypeORM)
- **AI Service**: OpenAI API
- **External API**: YouTube Data API

### 주요 라이브러리
- **Validation**: Zod
- **Logging**: NestJS Logger
- **HTTP Client**: Axios
- **Testing**: Jest

## 📋 배포 요구사항

### 환경 변수
- `OPENAI_API_KEY`: OpenAI API 키
- `YOUTUBE_API_KEY`: YouTube Data API 키
- `DATABASE_URL`: PostgreSQL 연결 문자열

### 인프라
- **서버**: Node.js 18+ 환경
- **데이터베이스**: PostgreSQL 13+
- **메모리**: 최소 2GB RAM
- **스토리지**: 10GB 이상

## 🎯 성공 지표

### 기능적 지표
- 분류 정확도 85% 이상 달성
- 99% 이상의 API 가용성
- 평균 응답 시간 10초 이내

### 비즈니스 지표
- 일일 분류 요청 1000건 이상 처리
- 사용자 만족도 4.5/5.0 이상
- 시스템 다운타임 0.1% 이하 