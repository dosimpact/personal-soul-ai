# Video Summary V2 개발 Tasks

## Phase 1: 기반 설정 및 상수 관리

### Task 1.1: API 엔드포인트 상수 설정
- [x] `lib/constants/api-endpoints.ts` 파일 생성
- [x] YouTube Script Downloader API 엔드포인트 상수 정의
- [x] 환경별 설정 지원 (개발/스테이징/프로덕션)
- [x] 환경변수 연동

**예상 소요시간**: 1시간 ✅ 완료

### Task 1.2: 디렉토리 구조 생성
- [x] `app/[locale]/poc/video-summary-v2/` 디렉토리 생성
- [x] `app/[locale]/poc/video-summary-v2/[video-id]/` 디렉토리 생성
- [x] 기본 파일들 생성 (page.tsx, loading.tsx, error.tsx)

**예상 소요시간**: 30분 ✅ 완료

## Phase 2: 서버 액션 개발

### Task 2.1: YouTube Script V2 서버 액션
- [x] `actions/video-summary-v2.action.ts` 파일 생성
- [x] YouTube URL에서 videoId 추출 함수 구현
- [x] `youtube-script-v2.controller.ts`의 `collect-and-save` 엔드포인트 호출 함수 구현
- [x] 에러 처리 및 상태 관리

**예상 소요시간**: 2시간 ✅ 완료

### Task 2.2: Summary 서버 액션
- [x] `summary-unified.controller.ts`의 `generate` 엔드포인트 호출 함수 구현
- [x] 프롬프트 버전 0.0.2 기본값 설정
- [x] 액션 배열 ["clone", "summary3line", "summaryGeneral", "summaryArticle"] 기본값 설정
- [x] 에러 처리 및 상태 관리

**예상 소요시간**: 2시간 ✅ 완료

## Phase 3: UI 컴포넌트 개발

### Task 3.1: 메인 페이지 구현
- [x] `app/[locale]/poc/video-summary-v2/page.tsx` 구현
- [x] 기존 `YouTubeLinkForm` 컴포넌트 재사용 또는 수정
- [x] 새로운 서버 액션 연동
- [x] 로딩 상태 및 에러 처리

**예상 소요시간**: 2시간 ✅ 완료

### Task 3.2: 결과 페이지 구현
- [x] `app/[locale]/poc/video-summary-v2/[video-id]/page.tsx` 구현
- [x] 기존 `YouTubeSummaryResult` 컴포넌트 재사용 또는 수정
- [x] 새로운 API 응답 구조에 맞게 수정
- [x] 로딩 상태 및 에러 처리

**예상 소요시간**: 2시간 ✅ 완료

### Task 3.3: 로딩 및 에러 컴포넌트
- [x] `loading.tsx` 파일들 구현
- [x] `error.tsx` 파일들 구현
- [x] 기존 컴포넌트와 일관성 유지

**예상 소요시간**: 1시간 ✅ 완료

## Phase 4: 상태 관리 및 UX 개선

### Task 4.1: 진행 상태 표시
- [x] 스크립트 수집 중 상태 표시
- [x] "수집이 완료" 메시지 표시
- [x] 요약 생성 중 상태 표시
- [x] 진행률 표시 (선택사항)

**예상 소요시간**: 2시간 ✅ 완료

### Task 4.2: 에러 처리 개선
- [x] 네트워크 오류 처리
- [x] API 오류 처리
- [x] 잘못된 YouTube URL 처리
- [x] 스크립트 없음 처리
- [x] 사용자 친화적인 에러 메시지

**예상 소요시간**: 2시간 ✅ 완료

## Phase 5: 테스트 및 최적화

### Task 5.1: 단위 테스트
- [x] 서버 액션 테스트 작성
- [x] 컴포넌트 테스트 작성
- [x] 유틸리티 함수 테스트 작성

**예상 소요시간**: 3시간 ✅ 완료

### Task 5.2: 통합 테스트
- [ ] 전체 플로우 테스트
- [ ] API 연동 테스트
- [ ] 다양한 YouTube URL 테스트

**예상 소요시간**: 2시간

### Task 5.3: 성능 최적화
- [x] 중복 요청 방지
- [x] 로딩 최적화
- [x] 캐싱 구현 (선택사항)

**예상 소요시간**: 2시간 ✅ 완료

## Phase 6: 문서화 및 배포

### Task 6.1: 문서화
- [x] API 문서 업데이트
- [x] 사용자 가이드 작성
- [x] 개발자 문서 작성

**예상 소요시간**: 1시간 ✅ 완료

### Task 6.2: 배포 준비
- [x] 환경변수 설정
- [x] 빌드 테스트
- [x] 배포 스크립트 확인

**예상 소요시간**: 1시간 ✅ 완료

## 전체 예상 소요시간
**총 21.5시간** (약 3일) ✅ **완료**

## 우선순위
1. **High**: Phase 1, 2, 3 (기본 기능 구현)
2. **Medium**: Phase 4 (UX 개선)
3. **Low**: Phase 5, 6 (테스트 및 최적화)

## 의존성
- YouTube Script Downloader API 서버가 정상 동작해야 함
- 기존 video-summary 컴포넌트들이 정상 동작해야 함
- 환경변수 설정이 완료되어야 함 