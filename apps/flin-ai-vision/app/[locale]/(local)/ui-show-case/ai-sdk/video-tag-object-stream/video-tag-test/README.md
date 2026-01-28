# YouTube 비디오 태그 분류 테스트 페이지

## 개요

이 페이지는 `/api/yt-summary/video-tag-object-stream` API의 비디오 태그 분류 기능을 실제로 테스트할 수 있는 인터랙티브한 UI를 제공합니다.

## 주요 기능

### 1. YouTube 스크립트 자동 수집
- YouTube 비디오 ID를 입력하면 자동으로 스크립트를 수집합니다
- YouTube URL 또는 11자리 비디오 ID 모두 지원
- 자동 파싱 기능으로 URL에서 비디오 ID를 추출

### 2. AI 기반 태그 자동 분류
- OpenAI GPT 모델을 사용한 지능형 태그 분류
- 16개의 사전 정의된 태그 카테고리 지원:
  - **개발**: 웹 개발, 앱 개발, 프로그래밍 언어, 서버/인프라
  - **AI**: 머신러닝, 생성형AI
  - **데이터**: 데이터분석
  - **비즈니스**: 제품기획/관리, 스타트업/경영
  - **성장**: 커리어/스킬
  - **트렌드**: 최신기술/뉴스
  - **도구**: 도구/생산성
  - **디자인**: UX리서치, UI디자인
  - **마케팅**: 프로덕트 마케팅, 퍼포먼스 마케팅

### 3. 실시간 스트리밍
- `streamObject` API를 사용한 실시간 결과 표시
- 태그 생성 과정을 실시간으로 확인 가능
- 부드러운 애니메이션과 함께 결과 업데이트

### 4. 상세 분석 결과
각 태그마다 다음 정보를 제공:
- **신뢰도 점수** (0-100): 해당 태그가 비디오 내용과 얼마나 일치하는지
- **선택 이유**: AI가 해당 태그를 선택한 구체적인 이유
- **비디오 요약**: 스크립트의 간단한 요약
- **주요 카테고리**: 비디오의 메인 카테고리

## 사용 방법

### 1. 기본 사용법

```typescript
// 비디오 ID 입력
const videoId = "dQw4w9WgXcQ";

// 또는 전체 URL 입력 (자동으로 ID 추출)
const url = "https://youtube.com/watch?v=dQw4w9WgXcQ";
```

### 2. 고급 설정

#### Temperature 조절
- **낮은 값 (0.0 - 0.5)**: 더 일관적이고 예측 가능한 결과
- **중간 값 (0.5 - 1.0)**: 균형잡힌 결과 (기본값: 0.3)
- **높은 값 (1.0 - 2.0)**: 더 창의적이고 다양한 결과

#### 모델 선택
- **GPT-4o**: 최신 모델, 가장 정확한 분석 (권장)
- **GPT-4o Mini**: 빠른 응답 속도, 경제적
- **GPT-4 Turbo**: 안정적인 성능

## API 명세

### 요청 (POST)

```typescript
{
  videoId: string;      // YouTube 비디오 ID (11자리)
  temperature?: number; // 0.0 ~ 2.0 (기본값: 0.3)
  model?: string;       // "gpt-4o" | "gpt-4o-mini" | "gpt-4-turbo"
}
```

### 응답 (Stream)

```typescript
{
  selectedTags: Array<{
    tag: TagEnum;        // 선택된 태그
    confidence: number;  // 신뢰도 점수 (0-100)
    reason: string;      // 선택 이유
  }>;
  summary?: string;      // 비디오 요약
  mainCategory?: string; // 주요 카테고리
}
```

## 코드 예제

### Client-side (React)

```typescript
import { experimental_useObject as useObject } from "@ai-sdk/react";

const { object, submit, isLoading, stop } = useObject({
  api: "/api/yt-summary/video-tag-object-stream",
  schema: videoScriptTagSchema,
});

// 분석 시작
submit({
  videoId: "dQw4w9WgXcQ",
  temperature: 0.3,
  model: "gpt-4o"
});

// 결과 접근
console.log(object.selectedTags);
console.log(object.summary);
```

### Server-side (API Route)

```typescript
import { streamObject } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { videoId, temperature, model } = await req.json();
  
  // 1. YouTube 스크립트 수집
  const collectionYT = await collectAndSave(videoId);
  
  // 2. AI로 태그 분류
  const result = streamObject({
    model: openai(model),
    schema: videoScriptTagSchema,
    prompt: `스크립트: ${collectionYT.text_only_ko}`,
    temperature,
  });
  
  return result.toTextStreamResponse();
}
```

## 기술 스택

- **Frontend**: React, TypeScript, Tailwind CSS
- **AI SDK**: Vercel AI SDK (@ai-sdk/react)
- **Streaming**: streamObject API
- **Validation**: Zod Schema
- **Backend**: Next.js API Routes
- **LLM**: OpenAI GPT-4o / GPT-4o Mini

## 주의사항

### API 제한사항
- `maxDuration`: 30초 (설정됨)
- YouTube 스크립트 수집 실패 시 에러 반환
- 비공개 또는 삭제된 비디오는 처리 불가

### 태그 선택 규칙
- 최소 1개, 최대 3개의 태그 선택
- 신뢰도가 높은 태그 우선 선택
- 여러 카테고리를 균형있게 고려
- 애매한 경우 신뢰도를 낮게 설정

## 예제 비디오 ID

테스트를 위한 예제 비디오 ID:
- `dQw4w9WgXcQ`: 일반 예제
- `jNQXAC9IVRw`: AI/ML 관련 영상 예제
- `9bZkp7q19f0`: 비즈니스 관련 영상 예제

## 트러블슈팅

### 일반적인 문제

1. **"YouTube 스크립트 수집 실패" 오류**
   - 비디오 ID가 올바른지 확인
   - 비디오가 공개 상태인지 확인
   - 자막이 활성화되어 있는지 확인

2. **응답이 너무 느림**
   - GPT-4o Mini 모델 사용 고려
   - 네트워크 연결 상태 확인
   - 서버 로그 확인

3. **태그가 선택되지 않음**
   - Temperature 값 조정
   - 비디오 내용이 태그 카테고리와 맞는지 확인
   - 스크립트 품질 확인

## 관련 파일

- API Route: `/app/api/yt-summary/video-tag-object-stream/route.ts`
- Schema: `/app/api/yt-summary/video-tag-object-stream/schema.ts`
- UI Component: `/app/[locale]/(local)/ui-show-case/ai-sdk/video-tag-object-stream/video-tag-test/page.tsx`

## 참고 자료

- [Vercel AI SDK - streamObject](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-object)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Zod Schema Validation](https://zod.dev/)

