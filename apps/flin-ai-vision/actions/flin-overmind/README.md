# Admin V2 Server Actions

이 디렉터리는 Next.js 서버 액션을 사용하여 백엔드 API와 통신하는 관리자 기능들을 제공합니다.

## 구조

```
actions/admin-v2/
├── ai-service.action.ts          # AI 서비스 관련 액션
├── youtube-collector-v2.action.ts # YouTube Collector V2 관련 액션
├── youtube-summarizer.action.ts  # YouTube 요약 관련 액션
├── qdrant.action.ts             # Qdrant 벡터 DB 관련 액션
├── ollama-queue.action.ts       # Ollama 큐 관련 액션
├── notion-publisher.action.ts    # Notion 발행 관련 액션
├── ghost-publisher.action.ts     # Ghost 블로그 발행 관련 액션
├── thread-publisher.action.ts    # Thread 발행 관련 액션
├── types.ts                     # 공통 타입 정의
├── index.ts                     # 모든 액션 내보내기
└── README.md                    # 이 파일
```

## 사용법

### 1. 액션 가져오기

```typescript
import { 
  getAIServiceStatus, 
  downloadScript, 
  generateVideoSummary 
} from '@/actions/admin-v2'
```

### 2. 액션 호출

```typescript
// FormData를 사용한 액션 호출
const formData = new FormData()
formData.append('videoId', 'dQw4w9WgXcQ')

const result = await generateVideoSummary(formData)

if (result.success) {
  console.log('성공:', result.data)
} else {
  console.error('오류:', result.error)
}
```

### 3. 직접 파라미터를 사용한 액션 호출

```typescript
const result = await getAIServiceStatus()

if (result.success) {
  console.log('AI 서비스 상태:', result.data)
} else {
  console.error('상태 확인 실패:', result.error)
}
```

## 공통 응답 형식

모든 액션은 다음과 같은 응답 형식을 따릅니다:

```typescript
interface BaseResponse {
  success: boolean
  message: string
  data?: unknown
  error?: string
}
```

## 에러 처리

액션은 다음과 같은 에러 코드를 반환할 수 있습니다:

- `REQUIRED_FIELDS_MISSING`: 필수 필드 누락
- `INVALID_FORMAT`: 잘못된 형식
- `API_ERROR`: API 호출 오류
- `NETWORK_ERROR`: 네트워크 오류
- `VALIDATION_ERROR`: 유효성 검사 오류
- `NOT_FOUND`: 리소스를 찾을 수 없음
- `UNAUTHORIZED`: 인증되지 않음
- `FORBIDDEN`: 접근 권한 없음
- `RATE_LIMITED`: 요청 제한 초과
- `INTERNAL_ERROR`: 내부 서버 오류

## 환경 변수

다음 환경 변수를 설정해야 합니다:

```env
API_BASE_URL=http://localhost:4000
```

## 주요 기능

### AI Service
- AI 서비스 상태 확인
- 스트림 객체 테스트
- 서비스 헬스체크

### YouTube Collector V2
- 스크립트 다운로드/수집/조회
- 프레임 캡처/썸네일
- 비디오 정보 조회
- 채널 정보 조회
- API 키 검증

### YouTube Summarizer
- 비디오 요약 생성
- 컬렉션 요약 생성
- 시드 데이터 채널 관리
- 카테고리 관리

### Qdrant
- 벡터 검색
- 벡터 업서트/삭제
- 텍스트 임베딩 생성

### Ollama Queue
- 생성 요청 큐 등록
- 작업 상태 조회
- 큐 상태 관리

### Publishers
- Notion 페이지 생성
- Ghost 포스트 관리
- Thread 발행 관리

## 개발 가이드라인

1. **'use server' 지시어**: 모든 액션 파일의 맨 위에 추가
2. **에러 처리**: try-catch로 감싸고 적절한 에러 메시지 반환
3. **타입 안전성**: TypeScript 인터페이스와 zod 스키마 활용
4. **응답 형식**: BaseResponse 인터페이스 준수
5. **로깅**: console.error로 오류 로깅

## 예시

```typescript
// 새로운 액션 추가 예시
export async function exampleAction(formData: FormData): Promise<BaseResponse> {
  try {
    const param = formData.get('param') as string
    
    if (!param) {
      return {
        success: false,
        message: '파라미터가 필요합니다.',
        error: 'PARAM_REQUIRED',
      }
    }

    const response = await fetch(`${process.env.API_BASE_URL}/api/endpoint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ param }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      message: '작업이 완료되었습니다.',
      data,
    }
  } catch (error) {
    console.error('작업 오류:', error)
    return {
      success: false,
      message: '작업 중 오류가 발생했습니다.',
      error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
    }
  }
}
```
