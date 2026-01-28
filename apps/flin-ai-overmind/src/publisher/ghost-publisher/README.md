# Ghost Publisher Module

Ghost CMS에 포스트를 생성하고 마크다운 콘텐츠를 HTML로 변환하여 추가하는 모듈입니다.

## 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 생성하고 다음 환경 변수들을 설정하세요:

```env
# Ghost Configuration
GHOST_API_KEY=your_ghost_api_key_here
GHOST_URL=https://your-ghost-site.com

# Environment
NODE_ENV=development
PORT=4000
```

## 사용법

### 1. 모듈 임포트

```typescript
import { GhostPublisherModule } from './ghost-publisher/ghost-publisher.module';

@Module({
  imports: [GhostPublisherModule],
  // ...
})
export class AppModule {}
```

### 2. 서비스 사용

```typescript
import { GhostPublisherService } from './ghost-publisher/ghost-publisher.service';
import { CreatePostDto } from './ghost-publisher/dto/create-post.dto';

@Injectable()
export class YourService {
  constructor(private readonly ghostPublisherService: GhostPublisherService) {}

  async createGhostPost(data: CreatePostDto) {
    return await this.ghostPublisherService.createPost(data);
  }
}
```

### 3. API 사용

#### 포스트 조회 API
```bash
GET /ghost-publisher/get-posts?ghostApiKey=your_api_key&ghostUrl=https://your-ghost-site.com
```

#### 포스트 생성 API
```bash
POST /ghost-publisher/create-post
Content-Type: application/json

{
  "ghostApiKey": "your_ghost_api_key",
  "ghostUrl": "https://your-ghost-site.com",
  "title": "포스트 제목",
  "content": "# 제목\n\n이것은 **마크다운** 콘텐츠입니다.\n\n- 리스트 항목 1\n- 리스트 항목 2",
  "status": "draft",
  "featureImage": "https://example.com/image.jpg",
  "customExcerpt": "포스트 요약",
  "metaTitle": "SEO 제목",
  "metaDescription": "SEO 설명",
  "tags": ["태그1", "태그2"]
}
```

#### 포스트 업데이트 API
```bash
PUT /ghost-publisher/update-post/:postId
Content-Type: application/json

{
  "ghostApiKey": "your_ghost_api_key",
  "ghostUrl": "https://your-ghost-site.com",
  "title": "업데이트된 제목",
  "content": "# 업데이트된 내용\n\n새로운 내용입니다.",
  "status": "published"
}
```

#### 포스트 삭제 API
```bash
DELETE /ghost-publisher/delete-post/:postId?ghostApiKey=your_api_key&ghostUrl=https://your-ghost-site.com
```

## API 응답

성공적인 포스트 생성 시 다음과 같은 응답을 받습니다:

```json
{
  "id": "포스트_ID",
  "uuid": "포스트_UUID",
  "title": "포스트 제목",
  "slug": "post-slug",
  "html": "<h1>제목</h1><p>HTML 변환된 내용</p>",
  "plaintext": "평문 텍스트",
  "feature_image": "https://example.com/image.jpg",
  "featured": false,
  "status": "draft",
  "visibility": "public",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z",
  "published_at": null,
  "url": "https://your-ghost-site.com/post-slug/",
  "excerpt": "포스트 요약",
  "reading_time": 5,
  "tags": [],
  "authors": []
}
```

## DTO 스키마

### CreatePostDto

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| `ghostApiKey` | string | ✅ | Ghost Admin API 키 |
| `ghostUrl` | string | ✅ | Ghost 사이트 URL |
| `title` | string | ✅ | 포스트 제목 |
| `content` | string | ✅ | 마크다운 형태의 콘텐츠 |
| `status` | string | ❌ | 포스트 상태 (draft, published) |
| `featureImage` | string | ❌ | 대표 이미지 URL |
| `customExcerpt` | string | ❌ | 커스텀 요약 |
| `metaTitle` | string | ❌ | SEO 메타 제목 |
| `metaDescription` | string | ❌ | SEO 메타 설명 |
| `tags` | string[] | ❌ | 태그 배열 |

## 지원하는 마크다운 요소

이 모듈은 다음 마크다운 요소들을 HTML로 변환합니다:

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

## Ghost 설정

### 1. API 키 생성
1. Ghost Admin 패널에 로그인
2. Settings > Integrations 메뉴로 이동
3. "Add custom integration" 클릭
4. 통합 이름 입력 후 생성
5. Admin API Key 복사

### 2. Content API vs Admin API
- **Content API**: 공개 포스트 조회용 (읽기 전용)
- **Admin API**: 포스트 생성/수정/삭제용 (읽기/쓰기)

### 3. Ghost URL 확인
- Ghost 사이트의 기본 URL 사용
- 예: `https://your-ghost-site.com`

## 에러 처리

모듈은 다음과 같은 에러 상황을 처리합니다:

- **BadRequestException**: Ghost API 호출 실패 시
- **ValidationError**: DTO 유효성 검사 실패 시

## 프로젝트 구조

```
src/ghost-publisher/
├── ghost-publisher.module.ts      # 모듈 정의
├── ghost-publisher.controller.ts  # API 컨트롤러
├── ghost-publisher.service.ts     # 비즈니스 로직 서비스
├── dto/                           # 데이터 전송 객체
│   └── create-post.dto.ts
├── interfaces/                    # 타입 정의
│   └── ghost-post.interface.ts
├── utils/                        # 유틸리티 함수
│   └── markdown-to-ghost.ts
└── README.md
```

## 의존성

- `@nestjs/common`: NestJS 기본 모듈
- `class-validator`: DTO 유효성 검사
- `fetch`: HTTP 요청 (Node.js 18+ 내장)

## Ghost API 참고

- [Ghost Admin API Documentation](https://ghost.org/docs/admin-api/)
- [Ghost Content API Documentation](https://ghost.org/docs/content-api/) 