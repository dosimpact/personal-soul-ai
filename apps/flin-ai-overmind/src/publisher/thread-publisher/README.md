# Thread Publisher Module

스레드(Threads) API를 통해 콘텐츠를 발행하는 모듈입니다.

## 기능

- 스레드 포스트 생성
- 스레드 포스트 조회
- 스레드 포스트 삭제
- 사용자 스레드 목록 조회

## API 엔드포인트

### 1. 스레드 포스트 생성
```
POST /thread-publisher/create-thread
```

**Request Body:**
```json
{
  "accessToken": "your_access_token",
  "text": "스레드 포스트 내용",
  "mediaUrls": ["https://example.com/image.jpg"],
  "replyTo": "thread_id_to_reply_to",
  "isQuote": false,
  "quotedThreadId": "thread_id_to_quote"
}
```

### 2. 스레드 포스트 조회
```
GET /thread-publisher/get-thread/:threadId?accessToken=your_access_token
```

### 3. 스레드 포스트 삭제
```
DELETE /thread-publisher/delete-thread/:threadId?accessToken=your_access_token
```

### 4. 사용자 스레드 목록 조회
```
GET /thread-publisher/get-user-threads?accessToken=your_access_token&limit=10
```

## 인증

모든 API 호출에는 `accessToken`이 필요합니다. 이는 환경변수가 아닌 요청 시 인자로 전달됩니다.

## 사용 예시

### 스레드 포스트 생성
```typescript
const createThreadDto = {
  accessToken: "your_instagram_access_token",
  text: "안녕하세요! 새로운 스레드 포스트입니다.",
  mediaUrls: ["https://example.com/image.jpg"],
  isQuote: false
};

const result = await threadPublisherService.createThread(createThreadDto);
```

### 스레드 포스트 조회
```typescript
const authConfig = { accessToken: "your_instagram_access_token" };
const thread = await threadPublisherService.getThread("thread_id", authConfig);
```

## 주의사항

1. 스레드 API는 Instagram Graph API를 기반으로 합니다.
2. 유효한 Instagram 액세스 토큰이 필요합니다.
3. 미디어 URL은 공개적으로 접근 가능한 URL이어야 합니다.
4. API 호출 제한이 있을 수 있으므로 적절한 에러 핸들링이 필요합니다.

## 에러 처리

모든 API 호출은 적절한 HTTP 상태 코드와 함께 에러 메시지를 반환합니다:

- `400 Bad Request`: 잘못된 요청 데이터
- `401 Unauthorized`: 인증 실패
- `404 Not Found`: 리소스를 찾을 수 없음
- `500 Internal Server Error`: 서버 내부 오류 