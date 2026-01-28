# AI Module

Vercel AI SDK를 사용한 AI 서비스 모듈입니다.

## 기능

- Vercel AI SDK를 통한 OpenAI API 통합
- 스트리밍 응답 지원
- 도구(Tools) 기능 지원
- 메시지 기반 대화 지원
- API 키 유효성 검증
- 폴백 처리 (API 키 없을 때 더미 응답)

## 환경 변수

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o
OPENAI_MAX_TOKENS=2000
```

## 사용법

### 1. 모듈 임포트

```typescript
import { AIModule } from './ai/ai.module';

@Module({
  imports: [AIModule],
  // ...
})
export class AppModule {}
```

### 2. 서비스 사용

```typescript
import { OpenAIService } from './ai/services/openai.service';

@Injectable()
export class YourService {
  constructor(private readonly openAIService: OpenAIService) {}

  // 기본 요약 생성
  async generateSummary(prompt: string, script: string) {
    return await this.openAIService.generateSummary(prompt, script);
  }

  // 스트리밍 요약 생성
  async generateStreamingSummary(prompt: string, script: string) {
    const chunks: string[] = [];
    await this.openAIService.generateSummaryWithStream(
      prompt, 
      script, 
      (chunk) => chunks.push(chunk)
    );
    return chunks.join('');
  }

  // 도구를 사용한 요약 생성
  async generateSummaryWithTools(prompt: string, script: string) {
    const tools = this.openAIService.createSummaryTool();
    return await this.openAIService.generateSummaryWithTools(prompt, script, tools);
  }

  // 메시지 기반 요약 생성
  async generateSummaryWithMessages(messages: CoreMessage[]) {
    return await this.openAIService.generateSummaryWithMessages(messages);
  }

  // API 상태 확인
  async checkAPIStatus() {
    return await this.openAIService.validateAPIKey();
  }
}
```

### 3. API 엔드포인트

#### AI 상태 확인
```bash
GET /ai-status
```

응답 예시:
```json
{
  "status": "connected",
  "message": "OpenAI API에 연결되어 있습니다.",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## API 메서드

### OpenAIService

#### 기본 메서드
- `generateSummary(prompt, script)`: 동기식 요약 생성
- `generateSummaryWithStream(prompt, script, onChunk)`: 스트리밍 방식 요약 생성
- `validateAPIKey()`: OpenAI API 키 유효성 검증

#### 고급 메서드
- `generateSummaryWithTools(prompt, script, tools)`: 도구를 사용한 요약 생성
- `generateSummaryWithMessages(messages)`: 메시지 배열을 사용한 요약 생성
- `createSummaryTool()`: 요약 도구 생성 (Zod 스키마 기반)

## Vercel AI SDK 특징

### 1. 통합된 인터페이스
- 다양한 AI 모델과 프로바이더를 하나의 인터페이스로 사용
- 모델 변경 시 한 줄의 코드만 수정하면 됨

### 2. 스트리밍 지원
- 실시간 텍스트 스트리밍
- 사용자 경험 향상

### 3. 도구(Tools) 기능
- Zod 스키마를 사용한 타입 안전한 도구 정의
- 다단계 도구 호출 지원 (`maxSteps`)

### 4. 메시지 기반 대화
- 대화 히스토리 유지
- 컨텍스트 인식

## 프로젝트 구조

```
src/ai/
├── ai.module.ts              # AI 모듈 정의
├── services/
│   └── openai.service.ts     # OpenAI 서비스 (AI SDK 사용)
├── controllers/
│   └── ai-status.controller.ts # AI 상태 확인 컨트롤러
└── README.md                 # 이 파일
```

## 의존성

- `@nestjs/common`: NestJS 기본 모듈
- `@nestjs/config`: 환경 변수 관리
- `@ai-sdk/openai`: Vercel AI SDK OpenAI 프로바이더
- `ai`: Vercel AI SDK 코어
- `zod`: 스키마 검증 및 타입 안전성

## 참고 자료

- [Vercel AI SDK 공식 문서](https://ai-sdk.dev/docs/getting-started/nodejs)
- [AI SDK Node.js 퀵스타트](https://ai-sdk.dev/docs/getting-started/nodejs) 