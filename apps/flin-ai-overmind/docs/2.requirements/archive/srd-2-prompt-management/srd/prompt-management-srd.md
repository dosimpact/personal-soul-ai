# 프롬프트 관리 모듈 SRD (Software Requirements Document)

## 1. 개요

### 1.1 목적
YouTube 스크립트 요약 시스템에서 사용되는 AI 프롬프트들을 체계적으로 관리하고, 버전별로 프롬프트를 추적할 수 있는 모듈을 개발합니다.

### 1.2 범위
- 프롬프트 버전 관리
- 다양한 요약 타입별 프롬프트 저장
- 프롬프트 버전별 필터링 및 조회
- 프롬프트 업데이트 시 자동 버전 관리

## 2. 기능 요구사항

### 2.1 프롬프트 저장 및 업데이트 (Upsert)
- **FR-1**: 프롬프트 버전을 기반으로 프롬프트를 저장하거나 업데이트할 수 있어야 한다
- **FR-2**: 프롬프트 버전은 고유한 식별자로 사용되어야 한다
- **FR-3**: 기존 버전이 있으면 업데이트하고, 없으면 새로 생성해야 한다
- **FR-4**: 생성일시와 수정일시를 자동으로 기록해야 한다
- **FR-5**: 업데이트 시 자동으로 버전이 증가해야 한다

### 2.2 프롬프트 조회
- **FR-6**: 모든 프롬프트 버전을 조회할 수 있어야 한다
- **FR-7**: 특정 프롬프트 버전으로 필터링하여 조회할 수 있어야 한다
- **FR-8**: 조회 결과는 배열 형태로 반환되어야 한다

### 2.4 프롬프트 타입 관리
- **FR-10**: 3줄 요약용 시스템 프롬프트를 관리할 수 있어야 한다
- **FR-11**: 일반 요약용 시스템 프롬프트를 관리할 수 있어야 한다
- **FR-12**: 아티클 요약용 시스템 프롬프트를 관리할 수 있어야 한다
- **FR-13**: Q&A 요약용 시스템 프롬프트를 관리할 수 있어야 한다

## 3. 비기능 요구사항

### 3.1 성능
- **NFR-1**: 프롬프트 버전 조회 시 응답 시간이 100ms 이하여야 한다
- **NFR-2**: 프롬프트 버전 필드에 인덱스가 있어야 한다

### 3.2 데이터 무결성
- **NFR-3**: 프롬프트 버전은 중복되지 않아야 한다
- **NFR-4**: 모든 필수 필드는 NULL이 될 수 없어야 한다

### 3.3 확장성
- **NFR-5**: 새로운 프롬프트 타입이 추가될 수 있도록 설계되어야 한다

## 4. 데이터 모델

### 4.1 프롬프트 관리 테이블
```sql
prompt_management (
    id SERIAL PRIMARY KEY,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    prompt_version VARCHAR(50) NOT NULL,
    summary_3line_system_prompt TEXT NOT NULL,
    summary_general_system_prompt TEXT NOT NULL,
    summary_article_system_prompt TEXT NOT NULL,
    summary_qna_system_prompt TEXT NOT NULL
)
```

## 5. API 설계

### 5.1 프롬프트 조회 API
- **엔드포인트**: `GET /prompt-management`
- **쿼리 파라미터**: 
  - `prompt_version` (선택): 특정 버전으로 필터링
- **응답**: 프롬프트 배열

### 5.2 프롬프트 저장/업데이트 API (Upsert)
- **엔드포인트**: `POST /prompt-management` 또는 `PUT /prompt-management/upsert`
- **요청 본문**: 프롬프트 정보 (prompt_version 필수)
- **동작**: 
  - 기존 버전이 있으면 업데이트
  - 기존 버전이 없으면 새로 생성
- **응답**: 저장/업데이트된 프롬프트 정보

## 6. 구현 계획

### 📋 구현 완료 상태
- ✅ **엔터티**: `PromptManagement` 엔터티 생성 완료
- ✅ **DTO**: `PromptManagementDto`, `PromptManagementQueryDto` 생성 완료
- ✅ **서비스**: `PromptManagementService` 생성 완료 (리포지토리 통합)
- ✅ **컨트롤러**: `PromptManagementController` 생성 완료
- ✅ **모듈**: `PromptManagementModule` 생성 완료
- ✅ **API 엔드포인트**: 조회, Upsert API 구현 완료
- ✅ **구조 최적화**: 리포지토리 계층 제거, 코드 간소화 완료

### 6.1 1단계: 기본 구조 ✅ 완료
- 엔터티 생성 ✅
- 서비스 생성 ✅ (리포지토리 통합)
- 컨트롤러 생성 ✅

### 6.2 2단계: API 구현 ✅ 완료
- 조회 API 구현 ✅
- Upsert API 구현 ✅ (생성/업데이트 통합)

### 6.3 3단계: 구조 최적화 ✅ 완료
- 리포지토리 계층 제거 ✅
- 서비스에서 직접 TypeORM 사용 ✅
- 코드 간소화 완료 ✅

### 6.4 4단계: 테스트
- 단위 테스트 작성
- 통합 테스트 작성
- API 테스트 작성

## 7. 테스트 계획

### 7.1 단위 테스트
- 서비스 로직 테스트
- DTO 검증 테스트

### 7.2 통합 테스트
- API 엔드포인트 테스트
- 데이터베이스 연동 테스트

### 7.3 성능 테스트
- 대용량 데이터 조회 테스트
- 동시 요청 처리 테스트 