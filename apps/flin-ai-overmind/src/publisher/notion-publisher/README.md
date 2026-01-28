# Notion Publisher Module

Notion 데이터베이스에 페이지를 생성하고 마크다운 콘텐츠를 Notion 블록으로 변환하여 추가하는 모듈입니다.

## 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 환경 변수들을 설정하세요:

```env
# Notion Configuration
NOTION_API_KEY=your_notion_api_key_here
NOTION_DATABASE_ID=your_database_id_here

# Environment
NODE_ENV=development
PORT=4000
```

## 사용법

### 1. 모듈 임포트

```typescript
import { NotionPublisherModule } from './notion-publisher/notion-publisher.module';

@Module({
  imports: [NotionPublisherModule],
  // ...
})
export class AppModule {}
```

### 2. 서비스 사용

```typescript
import { NotionPublisherService } from './notion-publisher/notion-publisher.service';
import { CreatePageDto } from './notion-publisher/dto/create-page.dto';

@Injectable()
export class YourService {
  constructor(private readonly notionPublisherService: NotionPublisherService) {}

  async createNotionPage(data: CreatePageDto) {
    return await this.notionPublisherService.createPage(data);
  }
}
```

### 3. API 사용

#### 페이지 생성 API
```bash
POST /notion-publisher/create-page
Content-Type: application/json

{
  "notionApiKey": "your_notion_api_key",
  "databaseId": "your_database_id",
  "title": "페이지 제목",
  "content": "# 제목\n\n이것은 **마크다운** 콘텐츠입니다.\n\n- 리스트 항목 1\n- 리스트 항목 2",
  "icon": "📝",
  "coverImage": "https://example.com/cover-image.jpg",
  "tags": ["태그1", "태그2"],
  "properties": {
    "Status": {
      "select": {
        "name": "Published"
      }
    }
  }
}
```

## API 응답

성공적인 페이지 생성 시 다음과 같은 응답을 받습니다:

```json
{
  "id": "페이지_ID",
  "url": "https://notion.so/페이지_URL",
  "created_time": "2024-01-01T00:00:00.000Z",
  "last_edited_time": "2024-01-01T00:00:00.000Z",
  "properties": {
    "title": {
      "type": "title",
      "title": [
        {
          "text": {
            "content": "페이지 제목"
          }
        }
      ]
    }
  }
}
```

## DTO 스키마

### CreatePageDto

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `notionApiKey` | string | ✅ | Notion API 키 |
| `databaseId` | string | ✅ | Notion 데이터베이스 ID |
| `title` | string | ✅ | 페이지 제목 |
| `content` | string | ✅ | 마크다운 형태의 콘텐츠 |
| `icon` | string | ❌ | 페이지 아이콘 (이모지 또는 URL) |
| `coverImage` | string | ❌ | 페이지 커버 이미지 URL |
| `properties` | Record<string, unknown> | ❌ | 추가 속성들 |
| `tags` | string[] | ❌ | 태그 배열 |

## 지원하는 마크다운 요소

이 모듈은 다음 마크다운 요소들을 Notion 블록으로 변환합니다:

### 제목
```markdown
# 제목 1
## 제목 2
### 제목 3
```

### 리스트
```markdown
- 순서 없는 리스트
* 순서 없는 리스트 (별표)

1. 순서 있는 리스트
2. 순서 있는 리스트
```

### 코드 블록
```markdown
```javascript
console.log("Hello World");
```
```

### 인용구
```markdown
> 이것은 인용구입니다.
```

### 구분선
```markdown
---
또는
***
또는
___
```

### 일반 텍스트
```markdown
이것은 일반 텍스트입니다.
**굵은 텍스트**와 *기울임 텍스트*도 지원됩니다.
```

## Notion 설정

### 1. API 키 생성
1. [Notion Developers](https://developers.notion.com/) 페이지 방문
2. "New integration" 클릭
3. 통합 이름과 워크스페이스 선택
4. 생성된 API 키 복사

### 2. 데이터베이스 권한 설정
1. Notion에서 대상 데이터베이스 페이지 열기
2. 우상단 "Share" 버튼 클릭
3. 생성한 통합을 추가하고 권한 설정

### 3. 데이터베이스 ID 확인
1. 데이터베이스 페이지 URL에서 ID 추출
2. URL 형식: `https://notion.so/workspace/DATABASE_ID?v=...`
3. `DATABASE_ID` 부분이 데이터베이스 ID

## 에러 처리

모듈은 다음과 같은 에러 상황을 처리합니다:

- **BadRequestException**: Notion API 호출 실패 시
- **ValidationError**: DTO 유효성 검사 실패 시

## 프로젝트 구조

```
src/notion-publisher/
├── notion-publisher.module.ts      # 모듈 정의
├── notion-publisher.controller.ts  # API 컨트롤러
├── notion-publisher.service.ts     # 비즈니스 로직 서비스
├── dto/                           # 데이터 전송 객체
│   └── create-page.dto.ts
├── interfaces/                    # 타입 정의
│   └── notion-page.interface.ts
├── utils/                        # 유틸리티 함수
│   └── markdown-to-notion.ts
└── README.md
```

## 의존성

이 모듈은 다음 패키지들을 사용합니다:

- `@nestjs/common`: NestJS 기본 모듈
- `@notionhq/client`: Notion API 클라이언트
- `class-validator`: DTO 유효성 검사

## 예제 사용법

### YouTube 요약을 Notion에 게시

```typescript
import { NotionPublisherService } from './notion-publisher/notion-publisher.service';

@Injectable()
export class SummaryService {
  constructor(private readonly notionPublisherService: NotionPublisherService) {}

  async publishSummaryToNotion(videoId: string, summaryData: any) {
    const markdownContent = `
# ${summaryData.title}

## 3줄 요약
${summaryData.summary_3line_ko}

## 일반 요약
${summaryData.summary_general_ko}

## 아티클 형식 요약
${summaryData.summary_article_ko}

---
*원본 비디오: https://youtube.com/watch?v=${videoId}*
    `;

    return await this.notionPublisherService.createPage({
      notionApiKey: process.env.NOTION_API_KEY,
      databaseId: process.env.NOTION_DATABASE_ID,
      title: summaryData.title,
      content: markdownContent,
      icon: "📺",
      coverImage: summaryData.thumbnail_url,
      tags: ["YouTube", "요약"],
      properties: {
        "Video ID": {
          "rich_text": [
            {
              "text": {
                "content": videoId
              }
            }
          ]
        }
      }
    });
  }
}
```

### 커버 이미지 사용 예제

```typescript
// YouTube 썸네일을 커버 이미지로 사용
const pageData = {
  notionApiKey: "your-api-key",
  databaseId: "your-database-id",
  title: "개발자를 성장시키는 토스의 개발 문화",
  content: "# 개발자를 성장시키는 토스의 개발 문화\n\n## 3줄 요약\n...",
  icon: "🏢",
  coverImage: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  tags: ["개발", "토스", "문화", "성장"]
};

// 외부 이미지 URL을 커버 이미지로 사용
const pageDataWithExternalImage = {
  notionApiKey: "your-api-key",
  databaseId: "your-database-id",
  title: "프로젝트 소개",
  content: "# 프로젝트 소개\n\n## 개요\n...",
  icon: "🚀",
  coverImage: "https://example.com/project-cover.jpg",
  tags: ["프로젝트", "소개"]
};
```

### cURL 예제

```bash
# 커버 이미지와 함께 페이지 생성
curl -X POST http://localhost:4000/notion-publisher/create-page \
  -H "Content-Type: application/json" \
  -d '{
    "notionApiKey": "your-api-key",
    "databaseId": "your-database-id",
    "title": "테스트 페이지",
    "content": "# 테스트 페이지\n\n이것은 테스트 콘텐츠입니다.",
    "icon": "🧪",
    "coverImage": "https://images.unsplash.com/photo-1518709268805-4e9042af2176",
    "tags": ["테스트", "예제"]
  }'
```

## 주의사항

1. **API 키 보안**: Notion API 키는 환경 변수로 관리하고 코드에 하드코딩하지 마세요.
2. **속도 제한**: Notion API는 요청 속도 제한이 있으므로 대량 요청 시 적절한 지연을 추가하세요.
3. **마크다운 지원**: 모든 마크다운 문법이 지원되지 않을 수 있습니다. 복잡한 마크다운은 테스트 후 사용하세요.
4. **데이터베이스 스키마**: 사용하는 데이터베이스의 속성 스키마에 맞게 `properties`를 설정하세요. 