# 카테고리 관리 시스템 요구사항 명세서 (SRD)

## 1. 개요

### 1.1 목적
YouTube 스크립트 분류 시스템에서 사용할 카테고리를 계층적으로 관리하기 위한 시스템을 구축합니다.

### 1.2 범위
- 카테고리의 계층적 조회 기능
- 활성화된 카테고리만 조회
- level1, level2, level3 구조 지원

## 2. 시스템 요구사항

### 2.1 기능적 요구사항

#### 2.1.1 카테고리 조회 기능
- **FR-001**: 모든 활성화된 카테고리를 조회할 수 있어야 한다.
- **FR-002**: level1을 입력받아 해당하는 level2 카테고리들을 조회할 수 있어야 한다.
- **FR-003**: level2를 입력받아 해당하는 level3 카테고리들을 조회할 수 있어야 한다.

#### 2.1.2 카테고리 구조
- **FR-004**: 카테고리는 3단계 계층 구조를 지원해야 한다 (level1 > level2 > level3).
- **FR-005**: level2와 level3는 선택사항(nullable)이어야 한다.
- **FR-006**: level1은 필수 항목이어야 한다.

#### 2.1.3 활성화 상태 관리
- **FR-007**: is_active가 true인 카테고리만 조회되어야 한다.
- **FR-008**: 카테고리별로 활성화/비활성화 상태를 관리할 수 있어야 한다.

### 2.2 비기능적 요구사항

#### 2.2.1 성능 요구사항
- **NFR-001**: 카테고리 조회 응답 시간은 1초 이내여야 한다.
- **NFR-002**: 동시 사용자 100명을 지원해야 한다.

#### 2.2.2 보안 요구사항
- **NFR-003**: 카테고리 조회는 인증 없이 접근 가능해야 한다.
- **NFR-004**: 카테고리 수정/삭제는 관리자 권한이 필요하다.

#### 2.2.3 가용성 요구사항
- **NFR-005**: 시스템 가용성은 99.9% 이상이어야 한다.

## 3. 데이터 모델

### 3.1 카테고리 엔티티

```typescript
interface Category {
  id: number;                    // 고유 식별자
  level_1: string;              // 대분류 (필수)
  level_2: string | null;       // 중분류 (선택사항)
  level_3: string | null;       // 소분류 (선택사항)
  description: string | null;   // 카테고리 설명
  keywords: string[] | null;    // 키워드 배열
  is_active: boolean;           // 활성화 상태
  version: number;              // 버전 정보
  created_at: Date;             // 생성일시
  updated_at: Date;             // 수정일시
}
```

### 3.2 응답 데이터 구조

```typescript
interface CategoryListResponse {
  success: boolean;              // 성공 여부
  data: CategoryResponseDto[];   // 카테고리 목록
  message: string;               // 응답 메시지
  total: number;                 // 총 개수
}

interface CategoryResponseDto {
  id: number;
  level_1: string;
  level_2: string | null;
  level_3: string | null;
  description: string | null;
  keywords: string[] | null;
  is_active: boolean;
  version: number;
  created_at: Date;
  updated_at: Date;
}
```

## 4. API 명세

### 4.1 모든 활성화된 카테고리 조회

**엔드포인트**: `GET /categories`

**설명**: 모든 활성화된 카테고리를 조회합니다.

**요청 파라미터**: 없음

**응답 예시**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "level_1": "기술",
      "level_2": "프로그래밍",
      "level_3": "JavaScript",
      "description": "JavaScript 관련 콘텐츠",
      "keywords": ["javascript", "js", "프론트엔드"],
      "is_active": true,
      "version": 1,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "message": "모든 활성화된 카테고리 조회가 완료되었습니다",
  "total": 1
}
```

### 4.2 Level2 카테고리 조회

**엔드포인트**: `GET /categories/level2?level1={level1}`

**설명**: 특정 level1에 해당하는 level2 카테고리들을 조회합니다.

**요청 파라미터**:
- `level1` (string, 필수): 조회할 대분류명

**응답 예시**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "level_1": "기술",
      "level_2": "프로그래밍",
      "level_3": null,
      "description": "프로그래밍 관련 콘텐츠",
      "keywords": ["프로그래밍", "코딩"],
      "is_active": true,
      "version": 1,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "message": "기술의 하위 카테고리 조회가 완료되었습니다",
  "total": 1
}
```

### 4.3 Level3 카테고리 조회

**엔드포인트**: `GET /categories/level3?level2={level2}`

**설명**: 특정 level2에 해당하는 level3 카테고리들을 조회합니다.

**요청 파라미터**:
- `level2` (string, 필수): 조회할 중분류명

**응답 예시**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "level_1": "기술",
      "level_2": "프로그래밍",
      "level_3": "JavaScript",
      "description": "JavaScript 관련 콘텐츠",
      "keywords": ["javascript", "js"],
      "is_active": true,
      "version": 1,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "message": "프로그래밍의 하위 카테고리 조회가 완료되었습니다",
  "total": 1
}
```

## 5. 에러 처리

### 5.1 에러 응답 형식

```json
{
  "success": false,
  "message": "에러 메시지",
  "error": {
    "code": "ERROR_CODE",
    "details": "상세 에러 정보"
  }
}
```

### 5.2 주요 에러 케이스

- **400 Bad Request**: 잘못된 요청 파라미터
- **404 Not Found**: 요청한 카테고리가 존재하지 않음
- **500 Internal Server Error**: 서버 내부 오류

## 6. 데이터베이스 스키마

### 6.1 카테고리 테이블

```sql
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    level_1 VARCHAR(100) NOT NULL,           -- 대분류
    level_2 VARCHAR(100),                    -- 중분류 (선택사항)
    level_3 VARCHAR(100),                    -- 소분류 (선택사항)
    description TEXT,                        -- 카테고리 설명
    keywords TEXT[],                         -- 키워드 배열
    is_active BOOLEAN DEFAULT true,          -- 활성화 여부
    version INTEGER DEFAULT 1,               -- 버전 정보
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 6.2 인덱스

```sql
CREATE INDEX IF NOT EXISTS idx_categories_level_1 ON categories(level_1);
CREATE INDEX IF NOT EXISTS idx_categories_level_2 ON categories(level_2);
CREATE INDEX IF NOT EXISTS idx_categories_level_3 ON categories(level_3);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active);
```

## 7. 구현 가이드라인

### 7.1 아키텍처 패턴
- **Controller-Service-Repository 패턴** 사용
- **TypeORM**을 사용한 데이터베이스 접근
- **NestJS** 프레임워크 기반 구현

### 7.2 코드 구조
```
src/youtube-summarizer/category/
├── controllers/
│   └── category.controller.ts
├── services/
│   └── category.service.ts
├── repositories/
│   └── category.repository.ts
├── entities/
│   └── category.entity.ts
├── dto/
│   └── category.dto.ts
└── category.module.ts
```

### 7.3 테스트 요구사항
- **단위 테스트**: 각 서비스 메서드별 테스트
- **통합 테스트**: API 엔드포인트별 테스트
- **테스트 커버리지**: 80% 이상

## 8. 배포 및 운영

### 8.1 환경 설정
- **개발 환경**: 로컬 개발용 설정
- **스테이징 환경**: 테스트용 설정
- **운영 환경**: 실제 서비스용 설정

### 8.2 모니터링
- **API 응답 시간** 모니터링
- **에러율** 모니터링
- **데이터베이스 성능** 모니터링

## 9. 변경 이력

| 버전 | 날짜 | 변경 내용 | 작성자 |
|------|------|-----------|--------|
| 1.0 | 2024-12-19 | 초기 요구사항 명세서 작성 | System |

---

**문서 버전**: 1.0  
**최종 수정일**: 2024-12-19  
**작성자**: System  
**검토자**: - 