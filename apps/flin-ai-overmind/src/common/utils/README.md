# Common Utils

## YouTube Utils

YouTube URL에서 video ID를 추출하고 관련 작업을 수행하는 유틸리티 함수들입니다.

### 설치 및 사용

```typescript
import {
  getVideoIdFromUrl,
  isValidYoutubeUrl,
  normalizeYoutubeUrl,
  getCleanYoutubeUrl,
} from './youtube-utils';
```

### 함수 목록

#### `getVideoIdFromUrl(url: string): string`

YouTube URL에서 video ID를 추출합니다.

**지원하는 URL 패턴:**
- `https://www.youtube.com/watch?v=yxDTbFZbmLg`
- `https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-`
- `https://www.youtube.com/embed/dQw4w9WgXcQ`
- `https://www.youtube.com/v/dQw4w9WgXcQ`
- `https://www.youtube.com/shorts/dQw4w9WgXcQ`

**사용 예시:**
```typescript
// 표준 YouTube URL
const videoId1 = getVideoIdFromUrl('https://www.youtube.com/watch?v=yxDTbFZbmLg');
console.log(videoId1); // 'yxDTbFZbmLg'

// youtu.be URL (공유 링크)
const videoId2 = getVideoIdFromUrl('https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-');
console.log(videoId2); // 'ZwWtk-l1tC8'

// 유효하지 않은 URL
const videoId3 = getVideoIdFromUrl('https://example.com/video');
console.log(videoId3); // ''
```

#### `isValidYoutubeUrl(url: string): boolean`

URL이 유효한 YouTube URL인지 확인합니다.

**사용 예시:**
```typescript
const isValid1 = isValidYoutubeUrl('https://www.youtube.com/watch?v=yxDTbFZbmLg');
console.log(isValid1); // true

const isValid2 = isValidYoutubeUrl('https://example.com/video');
console.log(isValid2); // false
```

#### `normalizeYoutubeUrl(url: string): string`

YouTube URL을 표준 형식으로 정규화합니다.

**사용 예시:**
```typescript
const normalized = normalizeYoutubeUrl('https://youtu.be/ZwWtk-l1tC8?si=RnXbTWgwqx3rBhc-');
console.log(normalized); // 'https://www.youtube.com/watch?v=ZwWtk-l1tC8'
```

#### `getCleanYoutubeUrl(url: string): string`

YouTube URL에서 쿼리 파라미터를 제거하고 video ID만 포함된 깨끗한 URL을 반환합니다.

**사용 예시:**
```typescript
const cleanUrl = getCleanYoutubeUrl('https://www.youtube.com/watch?v=yxDTbFZbmLg&t=30s&feature=share');
console.log(cleanUrl); // 'https://www.youtube.com/watch?v=yxDTbFZbmLg'
```

### 에러 처리

모든 함수는 다음과 같은 경우에 안전하게 처리됩니다:

- `null` 또는 `undefined` 입력
- 빈 문자열 입력
- 문자열이 아닌 타입 입력
- 유효하지 않은 YouTube URL

이러한 경우에는 빈 문자열(`''`)을 반환하거나 `false`를 반환합니다.

### 테스트

테스트 파일: `youtube-utils.spec.ts`

```bash
npm test -- src/common/utils/youtube-utils.spec.ts
```

### 주의사항

- Video ID는 11자리 문자열입니다 (알파벳, 숫자, 하이픈, 언더스코어 포함)
- 정규식 패턴은 YouTube의 표준 URL 형식을 기반으로 합니다
- YouTube의 URL 형식이 변경될 경우 정규식 패턴을 업데이트해야 할 수 있습니다 