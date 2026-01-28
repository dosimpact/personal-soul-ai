# Content Publisher Module

YouTube 비디오의 요약된 정보를 Notion에 퍼블리싱하는 모듈입니다.

## 기능

- `video_id`를 입력받아 요약된 정보를 DB에서 조회
- 조회된 정보를 Notion 페이지로 퍼블리싱
- 마크다운 형태의 구조화된 콘텐츠 생성

## API 엔드포인트

### POST /content-publisher/publish

YouTube 비디오의 요약 정보를 Notion에 퍼블리싱합니다.

#### 요청 본문

```json
{
  "videoId": "string",
  "notionApiKey": "string",
  "databaseId": "string",
  "icon": "string (optional)",
  "tags": ["string"] (optional)
}
```

#### 응답

```json
{
  "success": true,
  "videoId": "string",
  "notionPageId": "string",
  "notionPageUrl": "string",
  "title": "string",
  "message": "string"
}
```

## 사용 예시

```bash
curl -X POST http://localhost:3000/content-publisher/publish \
  -H "Content-Type: application/json" \
  -d '{
    "videoId": "dQw4w9WgXcQ",
    "notionApiKey": "your-notion-api-key",
    "databaseId": "your-database-id",
    "icon": "📹",
    "tags": ["youtube", "summary"]
  }'
```

## 생성되는 Notion 페이지 구조

1. **제목**: YouTube 비디오 제목
2. **비디오 정보**: 채널 URL, 업로드 날짜, 재생 시간, 조회수
3. **3줄 요약**: 핵심 내용을 3줄로 요약
4. **일반 요약**: 전체적인 내용 요약
5. **아티클 요약**: 기사 형태의 상세 요약
6. **원본 설명**: YouTube 원본 설명

## 의존성

- `notion-publisher`: Notion API 연동
- `youtube-summarizer`: 요약 데이터 조회
- `TypeORM`: 데이터베이스 연동

## 모듈 구조

```
src/content-publisher/
├── controllers/
│   └── content-publisher.controller.ts
├── services/
│   └── content-publisher.service.ts
├── dto/
│   └── publish-content.dto.ts
├── interfaces/
│   └── published-content.interface.ts
├── content-publisher.module.ts
└── README.md
``` 