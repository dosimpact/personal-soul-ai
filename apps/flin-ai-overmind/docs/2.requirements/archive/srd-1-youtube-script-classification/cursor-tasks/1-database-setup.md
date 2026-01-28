# Task 1: 데이터베이스 설정 및 모델링

## 📋 개요
YouTube 스크립트 분류 서비스를 위한 데이터베이스 테이블 생성 및 엔티티 모델링 작업

## 🎯 목표
- 3단계 카테고리 체계를 위한 테이블 설계
- 분류 결과 저장을 위한 테이블 설계
- 시스템 설정 관리를 위한 테이블 설계
- TypeORM 엔티티 생성

## ✅ 체크리스트

### 1.1 카테고리 테이블 생성
- [x] `categories` 테이블 SQL 스크립트 작성
  - `id` (SERIAL PRIMARY KEY)
  - `level_1` (VARCHAR(100) NOT NULL)
  - `level_2` (VARCHAR(100) NOT NULL)
  - `level_3` (VARCHAR(100) NOT NULL)
  - `description` (TEXT)
  - `keywords` (TEXT[])
  - `is_active` (BOOLEAN DEFAULT true)
  - `created_at`, `updated_at` (TIMESTAMP)

- [x] 카테고리 테이블 인덱스 생성
  - `idx_categories_level_1`
  - `idx_categories_level_2`
  - `idx_categories_level_3`
  - `idx_categories_active`

### 1.2 분류 결과 테이블 생성
- [x] `classification_results` 테이블 SQL 스크립트 작성
  - `id` (SERIAL PRIMARY KEY)
  - `video_id` (VARCHAR(11) NOT NULL)
  - `level_1`, `level_2`, `level_3` (VARCHAR(100) NOT NULL)
  - `confidence_score` (DECIMAL(5,4))
  - `processing_time` (INTEGER)
  - `chunk_count` (INTEGER DEFAULT 1)
  - `chunk_results` (JSONB)
  - `created_at`, `updated_at` (TIMESTAMP)

- [x] 분류 결과 테이블 인덱스 생성
  - `idx_classification_video_id`
  - `idx_classification_level_1`
  - `idx_classification_level_2`
  - `idx_classification_level_3`
  - `idx_classification_created_at`

### 1.3 시스템 설정 테이블 생성
- [x] `system_settings` 테이블 SQL 스크립트 작성
  - `id` (SERIAL PRIMARY KEY)
  - `setting_key` (VARCHAR(100) UNIQUE NOT NULL)
  - `setting_value` (TEXT NOT NULL)
  - `description` (TEXT)
  - `created_at`, `updated_at` (TIMESTAMP)

- [x] 기본 설정값 INSERT 스크립트 작성
  - `chunk_size`: '5000'
  - `max_script_length`: '50000'
  - `classification_timeout`: '30'
  - `gpt_model`: 'gpt-3.5-turbo'
  - `max_tokens`: '2000'

### 1.4 TypeORM 엔티티 생성
- [x] `Category` 엔티티 생성
  - 파일 위치: `apps/flin-ai-overmind/src/entities/category.entity.ts`
  - TypeORM 데코레이터 적용
  - 관계 설정 (필요시)

- [x] `ClassificationResult` 엔티티 생성
  - 파일 위치: `apps/flin-ai-overmind/src/entities/classification-result.entity.ts`
  - TypeORM 데코레이터 적용
  - JSONB 타입 처리

- [x] `SystemSetting` 엔티티 생성
  - 파일 위치: `apps/flin-ai-overmind/src/entities/system-setting.entity.ts`
  - TypeORM 데코레이터 적용

### 1.5 마이그레이션 파일 생성
- [ ] TypeORM 마이그레이션 파일 생성
  - 파일 위치: `apps/flin-ai-overmind/src/migrations/`
  - 테이블 생성 마이그레이션
  - 기본 데이터 삽입 마이그레이션

### 1.6 독립 모듈 설정
- [x] `DatabaseModule` 생성
  - 파일 위치: `apps/flin-ai-overmind/src/database/database.module.ts`
  - 엔티티들을 독립적으로 관리
  - TypeORM 설정을 모듈 내부에서 처리
  - 다른 모듈과의 의존성 최소화

- [x] 모듈 격리 원칙 적용
  - 엔티티를 DatabaseModule에서만 관리
  - 다른 모듈에서 직접 엔티티 접근 금지
  - Repository 패턴을 통한 데이터 접근
  - 사이드 이펙트 방지를 위한 인터페이스 정의

- [ ] 데이터베이스 연결 테스트
  - 모듈 단위 테스트 구현
  - 연결 상태 모니터링
  - 에러 처리 및 복구 로직

## 🔧 구현 세부사항

### 파일 위치
- SQL 스크립트: `apps/flin-ai-overmind/sql/`
- 엔티티: `apps/flin-ai-overmind/src/entities/`
- 마이그레이션: `apps/flin-ai-overmind/src/migrations/`
- 모듈: `apps/flin-ai-overmind/src/modules/database.module.ts`

### 주요 변경사항
- 새로운 3개 테이블 추가
- TypeORM 엔티티 3개 생성
- 데이터베이스 스키마 업데이트
- 독립적인 DatabaseModule 생성
- 모듈 간 의존성 최소화

### 테스트 방법
- [ ] 마이그레이션 실행 테스트
- [ ] 엔티티 CRUD 테스트
- [ ] 인덱스 성능 테스트
- [ ] 데이터 무결성 테스트

## 📝 참고 문서
- [technical-specs.md](../technical-specs.md) - 데이터베이스 설계 섹션
- [acceptance-criteria.md](../acceptance-criteria.md) - AC-5.1~5.3 