# Admin V2 서버 액션 개발 계획 (SRD)

## 1. 개요

### 1.1 목적
Postman 컬렉션에 정의된 백엔드 API를 Next.js 서버 액션으로 래핑하여 프론트엔드에서 안전하고 타입 안전한 방식으로 백엔드 서비스와 통신할 수 있도록 하는 것

### 1.2 범위
- AI 서비스 관련 액션
- YouTube Collector V2 관련 액션
- YouTube Summarizer 관련 액션
- Classification 관련 액션
- Qdrant 벡터 DB 관련 액션
- Ollama 큐 관련 액션
- 콘텐츠 발행 관련 액션 (Notion, Ghost, Thread)

### 1.3 참조 문서
- Postman 컬렉션: `docs/flin-api-interface/postman-api.json`
- API 가이드: `docs/flin-api-interface/README-AI-Service-API.md`

## 2. 요구사항

### 2.1 기능 요구사항

#### 2.1.1 AI Service 액션
- **FR-AS-001**: AI 서비스 상태 확인 기능
- **FR-AS-002**: 스트림 객체 테스트 기능
- **FR-AS-003**: AI 서비스 헬스체크 기능

#### 2.1.2 YouTube Collector V2 액션
- **FR-YC-001**: 스크립트 다운로드/수집/조회 기능
- **FR-YC-002**: 프레임 캡처/썸네일 기능
- **FR-YC-003**: 비디오 정보 조회 기능
- **FR-YC-004**: 채널 정보 조회 기능
- **FR-YC-005**: API 키 검증 및 상태 확인 기능

#### 2.1.3 YouTube Summarizer 액션
- **FR-YS-001**: 비디오 요약 생성 기능
- **FR-YS-002**: 컬렉션 요약 생성 기능
- **FR-YS-003**: 시드 데이터 채널 관리 기능
- **FR-YS-004**: 카테고리 관리 기능

#### 2.1.4 Classification 액션
- **FR-CL-001**: 비디오 분류 기능
- **FR-CL-002**: 배치 분류 기능
- **FR-CL-003**: 워크플로우 실행 기능
- **FR-CL-004**: 분류 카테고리 관리 기능

#### 2.1.5 Qdrant 액션
- **FR-QD-001**: 벡터 검색 기능
- **FR-QD-002**: 벡터 업서트/삭제 기능
- **FR-QD-003**: 텍스트 임베딩 생성 기능

#### 2.1.6 Ollama Queue 액션
- **FR-OQ-001**: 생성 요청 큐 등록 기능
- **FR-OQ-002**: 작업 상태 조회 기능
- **FR-OQ-003**: 큐 상태 관리 기능

#### 2.1.7 Publisher 액션
- **FR-PU-001**: Notion 페이지 생성 기능
- **FR-PU-002**: Ghost 포스트 관리 기능
- **FR-PU-003**: Thread 발행 관리 기능

### 2.2 비기능 요구사항

#### 2.2.1 성능 요구사항
- **NFR-PER-001**: 모든 액션은 5초 이내에 응답해야 함
- **NFR-PER-002**: 대용량 데이터 처리 시 청크 단위로 처리

#### 2.2.2 보안 요구사항
- **NFR-SEC-001**: 'use server' 지시어 사용으로 클라이언트에서 직접 호출 불가
- **NFR-SEC-002**: 환경 변수를 통한 API 키 관리
- **NFR-SEC-003**: 입력 데이터 검증 및 sanitization

#### 2.2.3 안정성 요구사항
- **NFR-REL-001**: 모든 액션은 try-catch로 에러 처리
- **NFR-REL-002**: 적절한 에러 메시지와 로깅
- **NFR-REL-003**: 네트워크 오류 시 재시도 로직 고려

#### 2.2.4 유지보수성 요구사항
- **NFR-MAIN-001**: TypeScript를 사용한 타입 안전성
- **NFR-MAIN-002**: zod 스키마를 통한 입력 검증
- **NFR-MAIN-003**: 일관된 응답 형식 (BaseResponse 인터페이스)

## 3. 설계

### 3.1 아키텍처
```
Frontend Components
        ↓
Admin V2 Server Actions
        ↓
Backend API (localhost:4000)
```

### 3.2 공통 인터페이스
```typescript
interface BaseResponse {
  success: boolean
  message: string
  data?: unknown
  error?: string
}
```

### 3.3 에러 코드 체계
- `REQUIRED_FIELDS_MISSING`: 필수 필드 누락
- `INVALID_FORMAT`: 잘못된 형식
- `API_ERROR`: API 호출 오류
- `NETWORK_ERROR`: 네트워크 오류
- `VALIDATION_ERROR`: 유효성 검사 오류

## 4. 구현 계획

### 4.1 Phase 1: 기본 구조 (완료)
- [x] 디렉터리 구조 생성
- [x] 공통 타입 정의
- [x] 기본 액션 파일 생성

### 4.2 Phase 2: 핵심 기능 구현 (완료)
- [x] AI Service 액션
- [x] YouTube Collector V2 액션
- [x] YouTube Summarizer 액션
- [x] Classification 액션
- [x] Qdrant 액션
- [x] Ollama Queue 액션
- [x] Publisher 액션들

### 4.3 Phase 3: 테스트 및 검증 (예정)
- [ ] 단위 테스트 작성
- [ ] 통합 테스트 수행
- [ ] 에러 케이스 테스트
- [ ] 성능 테스트

### 4.4 Phase 4: 문서화 및 배포 (예정)
- [x] README 작성
- [ ] API 문서 업데이트
- [ ] 사용 예시 작성
- [ ] 배포 가이드 작성

## 5. 기술 스택

### 5.1 프론트엔드
- **Framework**: Next.js 14+
- **Language**: TypeScript
- **Server Actions**: Next.js Server Actions
- **Validation**: Zod

### 5.2 백엔드 연동
- **HTTP Client**: Fetch API
- **API Base**: 환경 변수 기반 설정
- **Error Handling**: Try-catch + 커스텀 에러 메시지

## 6. 파일 구조

```
actions/admin-v2/
├── ai-service.action.ts          # AI 서비스 관련 액션
├── youtube-collector-v2.action.ts # YouTube Collector V2 관련 액션
├── youtube-summarizer.action.ts  # YouTube 요약 관련 액션
├── classification.action.ts       # 분류 관련 액션
├── qdrant.action.ts             # Qdrant 벡터 DB 관련 액션
├── ollama-queue.action.ts       # Ollama 큐 관련 액션
├── notion-publisher.action.ts    # Notion 발행 관련 액션
├── ghost-publisher.action.ts     # Ghost 블로그 발행 관련 액션
├── thread-publisher.action.ts    # Thread 발행 관련 액션
├── types.ts                     # 공통 타입 정의
├── index.ts                     # 모든 액션 내보내기
└── README.md                    # 사용법 및 가이드라인
```

## 7. 사용법

### 7.1 기본 사용법
```typescript
import { getAIServiceStatus } from '@/actions/admin-v2'

const result = await getAIServiceStatus()
if (result.success) {
  console.log('상태:', result.data)
} else {
  console.error('오류:', result.error)
}
```

### 7.2 FormData 사용법
```typescript
import { generateVideoSummary } from '@/actions/admin-v2'

const formData = new FormData()
formData.append('videoId', 'dQw4w9WgXcQ')

const result = await generateVideoSummary(formData)
```

## 8. 테스트 계획

### 8.1 단위 테스트
- 각 액션 함수의 정상 동작 테스트
- 에러 케이스 처리 테스트
- 입력 검증 테스트

### 8.2 통합 테스트
- 백엔드 API와의 연동 테스트
- 실제 데이터를 사용한 엔드-투-엔드 테스트

### 8.3 성능 테스트
- 응답 시간 측정
- 동시 요청 처리 테스트

## 9. 위험 요소 및 대응 방안

### 9.1 위험 요소
- **R-001**: 백엔드 API 서버 다운
- **R-002**: 네트워크 지연
- **R-003**: API 키 노출
- **R-004**: 대용량 데이터 처리 시 메모리 부족

### 9.2 대응 방안
- **M-001**: 적절한 타임아웃 설정 및 재시도 로직
- **M-002**: 로딩 상태 표시 및 사용자 피드백
- **M-003**: 환경 변수 사용 및 .env 파일 보안
- **M-004**: 청크 단위 처리 및 스트리밍 고려

## 10. 향후 개선 계획

### 10.1 단기 개선 (1-2개월)
- 에러 처리 강화
- 로깅 시스템 개선
- 성능 최적화

### 10.2 중기 개선 (3-6개월)
- 캐싱 시스템 도입
- 재시도 로직 구현
- 모니터링 시스템 구축

### 10.3 장기 개선 (6개월 이상)
- 마이크로서비스 아키텍처 고려
- API 버전 관리 시스템
- 자동화된 테스트 및 배포

## 11. 결론

Admin V2 서버 액션은 Postman 컬렉션에 정의된 백엔드 API를 Next.js 환경에서 안전하고 효율적으로 사용할 수 있도록 하는 중요한 계층입니다. 

구현된 모든 액션은:
- 타입 안전성 보장
- 일관된 에러 처리
- 사용자 친화적인 메시지
- 확장 가능한 구조

를 제공하며, 프론트엔드 개발자들이 백엔드 서비스와 쉽게 통신할 수 있도록 지원합니다.

이 계획서는 지속적으로 업데이트되어야 하며, 실제 사용 경험과 피드백을 바탕으로 개선되어야 합니다.
