# Admin V2 Summary Testing SRD (Software Requirements Document)

## 1. 개요

### 1.1 목적
YouTube 동영상 스크립트를 수집하고 AI를 활용하여 요약 및 태그 카테고리 분류를 테스트하는 관리자 기능을 구현합니다.

### 1.2 범위
- YouTube 동영상 ID를 통한 스크립트 수집
- AI 모델을 활용한 스크립트 요약 및 분류
- 프롬프트 관리 시스템 연동
- 실시간 스트리밍 응답 처리

## 2. 기능 요구사항

### 2.1 핵심 기능
1. **프롬프트 관리 연동**: 시스템 프롬프트 동적 로딩
2. **YouTube 스크립트 수집**: 동영상 ID 기반 자동 스크립트 수집
3. **AI 요약 및 분류**: OpenAI API를 통한 스크립트 처리
4. **실시간 스트리밍**: 클라이언트 스트리밍 응답 처리

### 2.2 세부 기능

#### 2.2.1 프롬프트 호출
- **Endpoint**: `GET /prompt-management`
- **파라미터**: 
  - `prompt_version`: 프롬프트 버전 (예: "0.2")
  - `prompt_type`: 프롬프트 타입 (예: "summaryVideoTagCategories")
- **응답**: 해당하는 시스템 프롬프트 정보

#### 2.2.2 YouTube 스크립트 수집
- **Endpoint**: `POST /youtube-script/collect-and-save`
- **파라미터**:
  - `videoId`: YouTube 동영상 ID
  - `skipWhenCollected`: 이미 수집된 경우 스킵 여부
- **응답**: 스크립트 메타데이터 및 내용

#### 2.2.3 AI 처리 요청
- **Endpoint**: `POST /yt-summary/typed`
- **요청 본문**:
  ```json
  {
    "video_id": "yOXozqzLLhQ",
    "action": ["clone", "summaryVideoTagCategories"],
    "promptVersionCode": "0.1.1",
    "usingPromptManagement": true,
    "model": "gpt-4o-mini"
  }
  ```

## 3. 기술 요구사항

### 3.1 프론트엔드 기술 스택
- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **상태 관리**: Zustand
- **데이터 검증**: Zod
- **UI 컴포넌트**: shadcn/ui
- **패키지 관리**: pnpm
- **데이터 페칭**: React Query

### 3.2 백엔드 연동
- **API 통신**: RESTful API
- **스트리밍**: OpenAI API 스트리밍 응답
- **에러 처리**: 표준 HTTP 상태 코드

## 4. 아키텍처 설계

### 4.1 디렉토리 구조

#### 4.1.1 App Router 구조
```
app/admin-v2/summary-management/video-summary-single-test/
├── page.tsx          # 메인 페이지
├── loading.tsx       # 로딩 상태
└── error.tsx         # 에러 처리
```

#### 4.1.2 Container 구조
```
containers/admin-v2/summary-management/video-summary-single-test/
├── elements/         # 공통 UI 요소
├── widgets/          # 완성된 기능 블록
├── hooks/            # 커스텀 훅
├── types/            # 타입 정의
├── utils/            # 유틸리티 함수
└── store/            # 상태 관리
```

#### 4.1.3 API 구조
```
api/yt-summary/typed/
└── route.ts          # AI 처리 엔드포인트
```

### 4.2 컴포넌트 설계

#### 4.2.1 Widgets
- **VideoInputWidget**: YouTube 동영상 ID 입력
- **ScriptCollectionWidget**: 스크립트 수집 상태 표시
- **AITestingWidget**: AI 처리 요청 및 결과 표시
- **PromptManagementWidget**: 프롬프트 관리 연동

#### 4.2.2 Elements
- **VideoIdInput**: 동영상 ID 입력 필드
- **ActionSelector**: AI 액션 선택 드롭다운
- **ModelSelector**: AI 모델 선택
- **StreamingDisplay**: 실시간 응답 표시

## 5. 데이터 흐름

### 5.1 기본 워크플로우
1. 사용자가 YouTube 동영상 ID 입력
2. 프롬프트 관리 시스템에서 해당 타입의 시스템 프롬프트 로드
3. YouTube 스크립트 수집 요청
4. AI 처리 요청 및 스트리밍 응답 수신
5. 결과 표시 및 저장

### 5.2 에러 처리
- 네트워크 오류 시 재시도 메커니즘
- 잘못된 동영상 ID 처리
- AI API 제한 초과 시 사용자 알림

## 6. 사용자 인터페이스

### 6.1 레이아웃
- **헤더**: 기능 제목 및 설명
- **메인 영역**: 동영상 ID 입력 및 설정
- **결과 영역**: AI 처리 결과 표시
- **상태 표시**: 진행 상황 및 에러 메시지

### 6.2 반응형 디자인
- 모바일 및 데스크톱 최적화
- Tailwind CSS를 활용한 반응형 레이아웃

## 7. 성능 요구사항

### 7.1 응답 시간
- 프롬프트 로딩: 1초 이내
- 스크립트 수집: 5초 이내
- AI 처리 시작: 3초 이내

### 7.2 동시 사용자
- 동시 요청 처리: 최대 10개
- 스트리밍 연결 유지: 안정적 연결

## 8. 보안 요구사항

### 8.1 인증 및 권한
- 관리자 권한 확인
- API 키 보안 처리

### 8.2 데이터 보호
- 사용자 입력 검증
- API 응답 데이터 검증

## 9. 테스트 요구사항

### 9.1 단위 테스트
- 컴포넌트 렌더링 테스트
- 훅 로직 테스트
- 유틸리티 함수 테스트

### 9.2 통합 테스트
- API 연동 테스트
- 스트리밍 응답 테스트
- 에러 처리 테스트


## 11. 구현 TODO 체크리스트

### 11.1 API 개발
- [ ] `api/yt-summary/typed/route.ts` 생성
- [ ] 프롬프트 관리 API 연동 구현
- [ ] YouTube 스크립트 수집 API 연동 구현
- [ ] OpenAI API 스트리밍 응답 처리 구현
- [ ] Zod를 이용한 요청/응답 검증 구현

### 11.2 App Router 파일 생성
- [ ] `app/admin-v2/summary-management/video-summary-single-test/page.tsx` 생성
- [ ] `app/admin-v2/summary-management/video-summary-single-test/loading.tsx` 생성
- [ ] `app/admin-v2/summary-management/video-summary-single-test/error.tsx` 생성

### 11.3 Container 파일 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/elements/` 디렉토리 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/widgets/` 디렉토리 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/hooks/` 디렉토리 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/types/` 디렉토리 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/utils/` 디렉토리 생성
- [ ] `containers/admin-v2/summary-management/video-summary-single-test/store/` 디렉토리 생성

### 11.4 핵심 컴포넌트 구현
- [ ] VideoIdInput 컴포넌트 구현
- [ ] ActionSelector 컴포넌트 구현
- [ ] ModelSelector 컴포넌트 구현
- [ ] StreamingDisplay 컴포넌트 구현
- [ ] VideoInputWidget 구현
- [ ] ScriptCollectionWidget 구현
- [ ] AITestingWidget 구현
- [ ] PromptManagementWidget 구현

### 11.5 상태 관리 및 로직
- [ ] Zustand 스토어 설정
- [ ] React Query 설정
- [ ] 커스텀 훅 구현
- [ ] 에러 처리 로직 구현

### 11.6 스타일링 및 UI
- [ ] Tailwind CSS 클래스 적용
- [ ] shadcn/ui 컴포넌트 통합
- [ ] 반응형 디자인 구현
- [ ] 로딩 및 에러 상태 UI 구현

### 11.7 테스트 및 검증
- [ ] TypeScript 타입 검증
- [ ] 컴포넌트 렌더링 테스트
- [ ] API 연동 테스트
- [ ] 사용자 시나리오 테스트
