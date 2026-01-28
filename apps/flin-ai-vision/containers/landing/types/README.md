# 랜딩 페이지 타입 시스템

이 디렉토리는 랜딩 페이지의 모든 섹션에 대한 타입 정의와 Zod 스키마 검증을 포함합니다.

## 파일 구조

```
types/
├── schemas.ts           # Zod 스키마 정의 및 검증 함수
├── schemas.example.ts   # 사용 예제
├── index.ts            # 타입 및 스키마 re-export
└── README.md           # 이 문서
```

## 주요 기능

### 1. 타입 안전성
- TypeScript 인터페이스를 통한 컴파일 타임 타입 검사
- Zod 스키마를 통한 런타임 데이터 검증

### 2. 데이터 검증
- 문자열 길이 제한
- 필수 필드 검증
- URL 형식 검증
- 배열 크기 제한
- 숫자 범위 검증

### 3. 개발자 경험
- 한국어 에러 메시지
- Safe parsing (에러를 던지지 않는 검증)
- 개발 환경에서 자동 검증

## 스키마 규칙

### HeroData
- **badge**: 1-20자
- **title**: 10-100자
- **description**: 20-200자
- **primaryCTA**: 2-20자
- **secondaryCTA**: 2-20자
- **features**: 1-5개 항목, 각 2-30자
- **dashboardImageUrl**: 유효한 URL
- **dashboardImageAlt**: 5-100자

### LogosData
- **title**: 5-50자
- **logos**: 1-10개 항목
  - **src**: 필수
  - **alt**: 1-50자
  - **width/height**: 10-500px (선택사항)

### Feature
- **title**: 2-30자
- **description**: 10-120자
- **icon**: React 컴포넌트

### Step
- **step**: 1-5자
- **title**: 2-30자
- **description**: 10-150자

### Testimonial
- **quote**: 20-300자
- **author**: 2-30자
- **role**: 2-30자
- **rating**: 1-5점

### Plan
- **name**: 2-20자
- **price**: 1-20자
- **description**: 5-80자
- **features**: 1-10개 항목, 각 2-50자
- **cta**: 2-20자
- **popular**: boolean (선택사항)

### FAQ
- **question**: 5-150자
- **answer**: 10-500자

### AdoptionData
- **badge**: 1-20자
- **title**: 10-80자
- **description**: 20-200자
- **inputPlaceholder**: 5-30자
- **buttonText**: 2-15자
- **successMessage**: 10-100자

### LandingData (전체)
- **features**: 3-8개
- **steps**: 2-5개
- **testimonials**: 1-6개
- **monthlyPlans**: 1-5개
- **annualPlans**: 1-5개
- **faqs**: 3-10개

## 사용법

### 1. 기본 import
```typescript
import {
  heroDataSchema,
  validateLandingData,
  safeValidateLandingData,
  type HeroData,
  type LandingData,
} from "@/containers/landing/types";
```

### 2. 개별 섹션 검증
```typescript
// Safe 검증 (권장)
const result = safeValidateHeroData(heroData);
if (result.success) {
  // 검증 성공
  console.log(result.data);
} else {
  // 검증 실패
  console.error(result.error.issues);
}

// 직접 검증 (에러 발생)
try {
  const validData = validateHeroData(heroData);
} catch (error) {
  console.error("검증 실패:", error);
}
```

### 3. 전체 데이터 검증
```typescript
const landingData = useLandingData();
const result = safeValidateLandingData(landingData);

if (result.success) {
  // 모든 데이터가 유효함
  return result.data;
} else {
  // 어떤 데이터가 유효하지 않음
  console.error("검증 실패:", result.error.issues);
}
```

### 4. API 응답 검증
```typescript
async function fetchLandingData(locale: string) {
  const response = await fetch(`/api/landing/${locale}`);
  const rawData = await response.json();
  
  // 런타임 검증
  const result = safeValidateLandingData(rawData);
  
  if (result.success) {
    return result.data; // 타입 안전함
  } else {
    throw new Error("Invalid API response");
  }
}
```

## 개발 환경 자동 검증

`useLandingData` 훅은 개발 환경에서 자동으로 데이터를 검증합니다:

```typescript
// 개발 환경에서만 실행
if (process.env.NODE_ENV === "development") {
  const validationResult = safeValidateLandingData(selectedData);
  if (!validationResult.success) {
    console.warn("랜딩 페이지 데이터 검증 실패:", validationResult.error.issues);
  } else {
    console.log("✅ 랜딩 페이지 데이터 검증 성공");
  }
}
```

## 에러 메시지 예시

```
랜딩 페이지 데이터 검증 실패: [
  {
    path: ['heroData', 'title'],
    message: '제목은 최소 10자 이상이어야 합니다'
  },
  {
    path: ['heroData', 'dashboardImageUrl'],
    message: '유효한 URL이어야 합니다'
  },
  {
    path: ['features'],
    message: '최소 3개의 기능이 필요합니다'
  }
]
```

## 타입 추론

Zod 스키마에서 TypeScript 타입을 자동으로 추론합니다:

```typescript
// 스키마에서 타입 추론
export type HeroData = z.infer<typeof heroDataSchema>;
export type LandingData = z.infer<typeof landingDataSchema>;
```

## 확장성

새로운 섹션을 추가할 때:

1. `schemas.ts`에 새 스키마 정의
2. `LandingData` 인터페이스에 추가
3. 검증 함수 추가
4. `index.ts`에서 re-export

```typescript
// 새 섹션 추가 예시
export const newSectionSchema = z.object({
  title: z.string().min(5).max(50),
  content: z.string().min(10).max(200),
});

export const validateNewSection = (data: unknown) => 
  newSectionSchema.parse(data);
```

이 시스템을 통해 랜딩 페이지 데이터의 일관성과 안정성을 보장할 수 있습니다. 