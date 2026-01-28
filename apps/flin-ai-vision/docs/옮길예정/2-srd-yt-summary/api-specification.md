# Video Summary V2 API 명세서

## 개요
Video Summary V2에서 사용하는 API 엔드포인트들의 상세 명세

## 1. YouTube Script V2 API

### 1.1 스크립트 수집 및 저장
**엔드포인트**: `GET /youtube-collector-v2/script/collect-and-save`

**목적**: YouTube 비디오의 스크립트를 수집하고 데이터베이스에 저장

**파라미터**:
- `videoId` (string, required): YouTube 비디오 ID
- `langs` (string, optional): 언어 코드 (쉼표로 구분, 기본값: "ko,en")

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "videoId": "dQw4w9WgXcQ",
    "title": "비디오 제목",
    "scripts": [
      {
        "language": "ko",
        "content": "자막 내용...",
        "timestamp": "2024-01-01T00:00:00Z"
      }
    ]
  },
  "message": "스크립트 수집 및 저장이 완료되었습니다"
}
```

**에러 응답**:
```json
{
  "success": false,
  "error": {
    "code": "SCRIPT_NOT_FOUND",
    "message": "스크립트를 찾을 수 없습니다"
  }
}
```

## 2. Summary API

### 2.1 요약 생성
**엔드포인트**: `POST /summary/generate`

**목적**: YouTube 비디오 스크립트를 기반으로 요약 생성

**요청 본문**:
```json
{
  "videoId": "dQw4w9WgXcQ",
  "lang": "ko",
  "promptVersion": "0.0.2",
  "action": ["clone", "summary3line", "summaryGeneral", "summaryArticle"]
}
```

**파라미터 설명**:
- `videoId` (string, required): YouTube 비디오 ID
- `lang` (string, required): 요약 언어 (ko, en)
- `promptVersion` (string, optional): 프롬프트 버전 (기본값: "0.0.2")
- `action` (array, optional): 수행할 액션 목록 (기본값: ["clone", "summary3line", "summaryGeneral", "summaryArticle"])

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "videoId": "dQw4w9WgXcQ",
    "title": "비디오 제목",
    "summary": {
      "clone": "클론 요약 내용...",
      "summary3line": "핵심 요약 내용...",
      "summaryGeneral": "일반 요약 내용...",
      "summaryArticle": "기사형 요약 내용..."
    },
    "timestamp": "2024-01-01T00:00:00Z"
  },
  "message": "요약 생성이 완료되었습니다"
}
```

**에러 응답**:
```json
{
  "success": false,
  "error": {
    "code": "SUMMARY_GENERATION_FAILED",
    "message": "요약 생성에 실패했습니다"
  }
}
```

## 3. 공통 응답 형식

### 3.1 성공 응답
```json
{
  "success": true,
  "data": { ... },
  "message": "작업이 성공적으로 완료되었습니다"
}
```

### 3.2 에러 응답
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": { ... }
  }
}
```

## 4. 에러 코드

### 4.1 YouTube Script V2 API 에러
- `VIDEO_NOT_FOUND`: 비디오를 찾을 수 없음
- `SCRIPT_NOT_FOUND`: 스크립트를 찾을 수 없음
- `INVALID_VIDEO_ID`: 잘못된 비디오 ID
- `COLLECTION_FAILED`: 스크립트 수집 실패

### 4.2 Summary API 에러
- `SUMMARY_GENERATION_FAILED`: 요약 생성 실패
- `INVALID_PROMPT_VERSION`: 잘못된 프롬프트 버전
- `INVALID_ACTION`: 잘못된 액션
- `SCRIPT_REQUIRED`: 스크립트가 필요함

## 5. 환경별 설정

### 5.1 개발 환경
```typescript
export const API_ENDPOINTS = {
  YOUTUBE_SCRIPT_V2: 'http://localhost:4000',
  SUMMARY: 'http://localhost:4000'
};
```

### 5.2 스테이징 환경
```typescript
export const API_ENDPOINTS = {
  YOUTUBE_SCRIPT_V2: 'https://staging-api.example.com',
  SUMMARY: 'https://staging-api.example.com'
};
```

### 5.3 프로덕션 환경
```typescript
export const API_ENDPOINTS = {
  YOUTUBE_SCRIPT_V2: 'https://api.example.com',
  SUMMARY: 'https://api.example.com'
};
```

## 6. 사용 예시

### 6.1 스크립트 수집
```typescript
const response = await fetch(
  `${API_ENDPOINTS.YOUTUBE_SCRIPT_V2}/youtube-collector-v2/script/collect-and-save?videoId=${videoId}&langs=ko,en`
);
```

### 6.2 요약 생성
```typescript
const response = await fetch(`${API_ENDPOINTS.SUMMARY}/summary/generate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    videoId: 'dQw4w9WgXcQ',
    lang: 'ko',
    promptVersion: '0.0.2',
    action: ['clone', 'summary3line', 'summaryGeneral', 'summaryArticle']
  })
});
``` 