# Video Tag Object Stream API

비디오 스크립트를 분석하여 사전 정의된 태그로 자동 분류하는 스트리밍 API입니다.

## 개요

이 API는 Vercel AI SDK의 `streamObject`를 사용하여 비디오 스크립트를 실시간으로 분석하고, 가장 관련성 높은 태그들을 선택합니다. 각 태그는 신뢰도 점수와 선택 이유를 포함합니다.

## 엔드포인트

```
POST /api/yt-summary/video-tag-object-stream
```

## 요청 형식

```typescript
{
  "script": string;              // 필수: 비디오 스크립트 전체 텍스트
  "title"?: string;              // 선택: 비디오 제목
  "description"?: string;        // 선택: 비디오 설명
  "maxTags"?: number;           // 선택: 최대 선택할 태그 수 (기본값: 5)
  "temperature"?: number;        // 선택: 생성 온도 0-2 (기본값: 0.3)
  "model"?: string;             // 선택: 사용할 모델 (기본값: gpt-4o)
}
```

## 응답 형식

스트리밍 응답으로 다음 구조의 객체가 점진적으로 생성됩니다:

```typescript
{
  selectedTags: [
    {
      tag: string;           // 선택된 태그 (enum 값)
      confidence: number;     // 신뢰도 점수 (0-100)
      reason: string;        // 선택 이유
    }
  ],
  summary?: string;          // 스크립트 요약
  mainCategory?: string;     // 주요 카테고리
}
```

## 사용 가능한 태그

### 주제 카테고리
- `technology` - 기술
- `business` - 비즈니스
- `education` - 교육
- `entertainment` - 엔터테인먼트
- `health` - 건강
- `science` - 과학
- `sports` - 스포츠
- `travel` - 여행
- `food` - 음식
- `lifestyle` - 라이프스타일
- `gaming` - 게임
- `music` - 음악
- `art` - 예술
- `news` - 뉴스
- `politics` - 정치

### 콘텐츠 형식
- `tutorial` - 튜토리얼
- `review` - 리뷰
- `vlog` - 브이로그
- `interview` - 인터뷰
- `documentary` - 다큐멘터리
- `comedy` - 코미디
- `animation` - 애니메이션
- `music-video` - 뮤직비디오
- `live-stream` - 라이브 스트림
- `short-form` - 숏폼

### 대상 청중
- `kids` - 어린이
- `teens` - 청소년
- `adults` - 성인
- `professionals` - 전문가
- `beginners` - 초보자
- `advanced` - 고급 사용자

### 추가 특성
- `motivational` - 동기부여
- `informative` - 정보성
- `creative` - 창의적
- `controversial` - 논쟁적
- `trending` - 트렌딩

## 사용 예시

### JavaScript/TypeScript (fetch)

```typescript
const response = await fetch('/api/yt-summary/video-tag-object-stream', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    script: `안녕하세요! 오늘은 React 18의 새로운 기능인 Concurrent Rendering에 대해 알아보겠습니다.
    이 기능은 사용자 경험을 크게 향상시킬 수 있는 강력한 도구입니다...`,
    title: 'React 18 Concurrent Rendering 완벽 가이드',
    maxTags: 7,
  }),
});

const reader = response.body?.getReader();
// 스트림 처리...
```

### React with @ai-sdk/react

```tsx
import { experimental_useObject as useObject } from '@ai-sdk/react';
import { videoScriptTagSchema } from './schema';

function VideoTagAnalyzer() {
  const { object, submit, isLoading } = useObject({
    api: '/api/yt-summary/video-tag-object-stream',
    schema: videoScriptTagSchema,
  });

  const handleAnalyze = () => {
    submit({
      script: videoScript,
      title: videoTitle,
      maxTags: 5,
    });
  };

  return (
    <div>
      <button onClick={handleAnalyze} disabled={isLoading}>
        분석 시작
      </button>
      
      {object?.selectedTags?.map((tag, index) => (
        <div key={index}>
          <span>{tag.tag}</span>
          <span>{tag.confidence}%</span>
          <p>{tag.reason}</p>
        </div>
      ))}
    </div>
  );
}
```

## 특징

- ✅ **실시간 스트리밍**: 태그가 생성되는 과정을 실시간으로 확인
- ✅ **타입 안전성**: Zod 스키마를 통한 완벽한 타입 검증
- ✅ **신뢰도 점수**: 각 태그의 관련성을 0-100 점수로 표시
- ✅ **선택 이유 제공**: AI가 각 태그를 선택한 근거를 명확히 설명
- ✅ **다양한 태그 카테고리**: 주제, 형식, 대상 청중, 특성 등 다각도 분류
- ✅ **유연한 설정**: 태그 개수, 모델, 온도 등 커스터마이징 가능

## 에러 처리

### 400 Bad Request
- `script` 필드가 없거나 문자열이 아닌 경우
- 스크립트가 50자 미만인 경우

```json
{
  "error": "script 필드는 필수이며 문자열이어야 합니다."
}
```

### 500 Internal Server Error
- AI 모델 호출 실패
- 기타 서버 오류

```json
{
  "error": "서버 오류가 발생했습니다.",
  "message": "상세 오류 메시지"
}
```

## 성능 고려사항

- **최대 실행 시간**: 30초 (`maxDuration = 30`)
- **권장 스크립트 길이**: 50자 ~ 10,000자
- **권장 maxTags**: 3 ~ 10개
- **권장 temperature**: 0.2 ~ 0.5 (낮을수록 일관성 있는 결과)

## 개발 노트

이 API는 experiments의 `multiSelectSchema`를 참고하여 비디오 콘텐츠 분류에 특화되도록 설계되었습니다. 

핵심 개선사항:
1. 비디오 콘텐츠에 맞는 40여 개의 태그 enum 정의
2. 신뢰도 기반 태그 선택으로 정확도 향상
3. 스크립트뿐만 아니라 제목, 설명도 활용하여 컨텍스트 강화
4. System prompt를 통한 전문가 페르소나 부여

## 라이센스

이 코드는 프로젝트의 라이센스를 따릅니다.

