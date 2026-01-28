# Video Summary V2 개발 문서

## 개요
Video Summary V2는 YouTube 링크를 입력받아 스크립트 수집 및 요약을 진행하는 기능입니다. 기존 video-summary와 유사한 구조를 가지며, 새로운 API 엔드포인트를 사용합니다.

## 주요 기능
- YouTube URL 입력 및 videoId 추출
- 스크립트 수집 (`youtube-script-v2.controller.ts`의 `collect-and-save`)
- 요약 생성 (`summary-unified.controller.ts`의 `generate`)
- 결과 표시 및 에러 처리

## 문서 구조

### 📋 [requirements.md](./requirements.md)
- 기능 요구사항
- 기술 요구사항
- UI/UX 요구사항
- 성능 및 테스트 요구사항

### ✅ [tasks.md](./tasks.md)
- 개발 단계별 tasks
- 예상 소요시간
- 우선순위 및 의존성

### 🔌 [api-specification.md](./api-specification.md)
- API 엔드포인트 상세 명세
- 요청/응답 형식
- 에러 코드
- 환경별 설정

## 개발 환경 설정

### 1. API 엔드포인트 설정
```typescript
// lib/constants/api-endpoints.ts
export const API_ENDPOINTS = {
  YOUTUBE_SCRIPT_V2: process.env.YOUTUBE_SCRIPT_V2_API_URL || 'http://localhost:4000',
  SUMMARY: process.env.SUMMARY_API_URL || 'http://localhost:4000'
};
```

### 2. 환경변수 설정
```bash
# .env.local
YOUTUBE_SCRIPT_V2_API_URL=http://localhost:4000
SUMMARY_API_URL=http://localhost:4000
```

## 디렉토리 구조
```
app/[locale]/poc/video-summary-v2/
├── page.tsx                    # 메인 페이지 (YouTube 링크 입력)
├── loading.tsx                 # 로딩 컴포넌트
├── error.tsx                   # 에러 컴포넌트
└── [video-id]/
    ├── page.tsx               # 결과 페이지
    ├── loading.tsx            # 로딩 컴포넌트
    └── error.tsx              # 에러 컴포넌트
```

## 개발 가이드

### 1. 시작하기
1. [requirements.md](./requirements.md) 확인
2. [tasks.md](./tasks.md)에서 Phase 1부터 시작
3. API 엔드포인트 설정
4. 기본 디렉토리 구조 생성

### 2. 개발 순서
1. **Phase 1**: 기반 설정 및 상수 관리
2. **Phase 2**: 서버 액션 개발
3. **Phase 3**: UI 컴포넌트 개발
4. **Phase 4**: 상태 관리 및 UX 개선
5. **Phase 5**: 테스트 및 최적화
6. **Phase 6**: 문서화 및 배포

### 3. 테스트
- 단위 테스트: 서버 액션, 컴포넌트
- 통합 테스트: 전체 플로우, API 연동
- 다양한 YouTube URL 테스트

## API 연동

### 스크립트 수집
```typescript
// GET /youtube-collector-v2/script/collect-and-save
const response = await fetch(
  `${API_ENDPOINTS.YOUTUBE_SCRIPT_V2}/youtube-collector-v2/script/collect-and-save?videoId=${videoId}&langs=ko,en`
);
```

### 요약 생성
```typescript
// POST /summary/generate
const response = await fetch(`${API_ENDPOINTS.SUMMARY}/summary/generate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    videoId: 'dQw4w9WgXcQ',
    lang: 'ko',
    promptVersion: '0.0.2',
    action: ['clone', 'summary3line', 'summaryGeneral', 'summaryArticle']
  })
});
```

## 상태 관리

### 진행 상태
1. **스크립트 수집 중**: "스크립트 수집 중..."
2. **수집 완료**: "수집이 완료"
3. **요약 생성 중**: "요약 생성 중..."
4. **완료**: 요약 결과 표시

### 에러 처리
- 네트워크 오류
- API 오류
- 잘못된 YouTube URL
- 스크립트 없음

## 배포

### 환경별 설정
- **개발**: `http://localhost:4000`
- **스테이징**: `https://staging-api.example.com`
- **프로덕션**: `https://api.example.com`

### 환경변수
```bash
# 개발
YOUTUBE_SCRIPT_V2_API_URL=http://localhost:4000
SUMMARY_API_URL=http://localhost:4000

# 프로덕션
YOUTUBE_SCRIPT_V2_API_URL=https://api.example.com
SUMMARY_API_URL=https://api.example.com
```

## 모니터링
- API 호출 성공/실패 로깅
- 성능 메트릭 수집
- 에러 추적

## 기여 가이드
1. 요구사항 문서 확인
2. 개발 tasks 확인
3. API 명세서 참조
4. 테스트 작성
5. 문서 업데이트

## 문의사항
개발 중 문제가 발생하거나 질문이 있으면 팀 리드에게 문의하세요. 