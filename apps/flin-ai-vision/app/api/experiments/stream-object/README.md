# streamObject API Implementation

Vercel AI SDK의 `streamObject` API를 구현한 Next.js API 라우트입니다.

## 개요

이 API는 LLM을 사용하여 타입 안전하고 구조화된 객체를 스트리밍 방식으로 생성합니다.
정보 추출, 합성 데이터 생성, 분류 작업 등에 적합합니다.

## 엔드포인트

```
POST /api/experiments/stream-object
```

## 지원 모드

### 1. Object Mode (`output: 'object'`)
단일 구조화된 객체를 생성합니다.

```typescript
{
  mode: "object",
  schema: "recipe",
  prompt: "Generate a lasagna recipe"
}
```

### 2. Array Mode (`output: 'array'`)
구조화된 객체 배열을 생성합니다.

```typescript
{
  mode: "array",
  schema: "character",
  prompt: "Generate 3 hero descriptions"
}
```

### 3. No-Schema Mode (`output: 'no-schema'`)
스키마 없이 자유로운 형식의 JSON을 생성합니다.

```typescript
{
  mode: "no-schema",
  prompt: "Generate information about Mars"
}
```

### 4. Enum Mode (`output: 'enum'`)
미리 정의된 값들 중 하나를 선택합니다.

```typescript
{
  mode: "enum",
  enumValues: ["action", "comedy", "drama"],
  prompt: "Classify the genre of this movie..."
}
```

## Request Parameters

### 필수 파라미터

- `mode`: `'object' | 'array' | 'no-schema' | 'enum'` - 생성 모드
- `prompt` 또는 `messages`: 생성 요청 내용

### 선택적 파라미터

- `schema`: 사용할 스키마 타입 (object/array 모드에서)
  - `'videoTag'` - 비디오 태그 정보
  - `'videoTagItem'` - 비디오 태그 아이템
  - `'recipe'` - 레시피
  - `'character'` - 캐릭터
  - `'product'` - 제품
  - `'notification'` - 알림
  - `'task'` - 작업
  - `'multiSelect'` - 다중 선택 (태그 배열)
- `enumValues`: enum 모드에서 선택 가능한 값들의 배열
- `system`: AI 페르소나 설정을 위한 시스템 프롬프트
- `schemaName`: 스키마 이름 (일부 provider에서 LLM 가이드용)
- `schemaDescription`: 스키마 설명 (일부 provider에서 LLM 가이드용)
- `temperature`: 0-2 사이의 값 (창의성 조절)
- `maxTokens`: 생성할 최대 토큰 수
- `topP`: 0-1 사이의 값 (nucleus sampling)
- `messages`: 대화 기록 배열 (prompt 대신 사용 가능)

## Response

스트리밍 응답으로 부분 객체를 실시간으로 반환합니다.

## 사용 예제

### Client-side (React)

```typescript
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { recipeSchema } from "@/app/api/experiments/stream-object/schema";

const { object, submit, isLoading, stop, error } = useObject({
  api: "/api/experiments/stream-object",
  schema: recipeSchema,
});

// 기본 사용
submit({
  mode: "object",
  schema: "recipe",
  prompt: "Generate a lasagna recipe"
});

// System prompt 사용
submit({
  mode: "object",
  schema: "product",
  system: "You are a professional marketing expert...",
  prompt: "Create a product listing for headphones"
});

// 고급 설정 사용
submit({
  mode: "array",
  schema: "task",
  prompt: "Generate project tasks",
  temperature: 0.7,
  maxTokens: 1000,
  topP: 0.9
});
```

### Server-side

```typescript
import { openai } from "@ai-sdk/openai";
import { streamObject } from "ai";
import { recipeSchema } from "./schema";

const result = streamObject({
  model: openai("gpt-4o"),
  output: "object",
  schema: recipeSchema,
  system: "You are a professional chef...",
  prompt: "Generate a lasagna recipe",
  temperature: 0.7,
  onFinish: ({ object, error, usage }) => {
    console.log("Finished:", { object, error, usage });
  }
});

return result.toTextStreamResponse();
```

## 스키마 추가하기

새로운 스키마를 추가하려면:

1. `schema.ts`에 Zod 스키마 정의:

```typescript
export const mySchema = z.object({
  field1: z.string().describe("Description"),
  field2: z.number().describe("Description"),
});
```

2. `route.ts`에서 import 및 case 추가:

```typescript
import { mySchema } from "./schema";

// getSchema 함수에 추가
case "mySchema":
  return mySchema;
```

## 에러 핸들링

API는 다음과 같은 에러를 반환할 수 있습니다:

- `400`: 잘못된 요청 (mode, prompt 등 검증 실패)
- `500`: 서버 내부 오류

## 참고 자료

- [AI SDK streamObject 공식 문서](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-object)
- [Zod 문서](https://zod.dev/)
- [OpenAI API 문서](https://platform.openai.com/docs)

## 라이선스

MIT

