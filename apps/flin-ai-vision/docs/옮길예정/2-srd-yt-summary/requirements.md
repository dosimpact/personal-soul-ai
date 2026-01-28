# Video Summary V2 요구사항

## 개요
YouTube 링크를 입력받아 스크립트 수집 및 요약을 진행하는 기능

## 기능 요구사항

### 1. YouTube 링크 입력
- 사용자가 YouTube URL을 입력할 수 있는 폼 제공
- 기존 video-summary와 동일한 UI/UX 패턴 사용

### 2. 스크립트 수집
- 입력된 YouTube 링크에서 videoId 추출
- `youtube-script-v2.controller.ts`의 `@Get("collect-and-save")` 엔드포인트 호출
- 서버 액션으로 구현
- 수집 완료 시 "수집이 완료" 메시지 노출

### 3. 요약 생성
- 스크립트 수집 완료 후 자동으로 요약 진행
- `summary-unified.controller.ts`의 `@Post("generate")` 엔드포인트 호출
- 서버 액션으로 구현
- 프롬프트 버전: 0.0.2 (기본값)
- 액션: ["clone", "summary3line", "summaryGeneral", "summaryArticle"] (기본값)

### 4. 결과 표시
- 요약 결과를 기존 video-summary와 동일한 형태로 표시
- 로딩 상태 및 에러 처리 포함

## 기술 요구사항

### 1. API 엔드포인트
- 별도 배포된 서버의 주소를 상수로 관리
- 환경별 설정 지원 (개발/스테이징/프로덕션)

### 2. 디렉토리 구조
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

### 3. 서버 액션
- `actions/video-summary-v2.action.ts` 생성
- 스크립트 수집 및 요약 로직 구현
- 에러 처리 및 상태 관리

### 4. 상수 관리
- `lib/constants/api-endpoints.ts` 생성
- API 엔드포인트 URL 관리

## UI/UX 요구사항

### 1. 기존 video-summary와 동일한 디자인
- 동일한 컴포넌트 재사용
- 일관된 사용자 경험 제공

### 2. 상태 표시
- 스크립트 수집 중: "스크립트 수집 중..."
- 수집 완료: "수집이 완료"
- 요약 생성 중: "요약 생성 중..."
- 완료: 요약 결과 표시

### 3. 에러 처리
- 네트워크 오류
- API 오류
- 잘못된 YouTube URL
- 스크립트 없음

## 성능 요구사항

### 1. 로딩 최적화
- 스켈레톤 로딩 UI
- 진행률 표시

### 2. 캐싱
- 동일한 videoId에 대한 중복 요청 방지
- 결과 캐싱 (선택사항)

## 테스트 요구사항

### 1. 단위 테스트
- 서버 액션 테스트
- 컴포넌트 테스트

### 2. 통합 테스트
- 전체 플로우 테스트
- API 연동 테스트

## 배포 요구사항

### 1. 환경 설정
- 개발/스테이징/프로덕션 환경별 API 엔드포인트 설정
- 환경변수 관리

### 2. 모니터링
- API 호출 성공/실패 로깅
- 성능 메트릭 수집 