# YouTube 요약 기능 구현 Todo 체크리스트

## 1. YouTube 링크 입력 페이지 구현
- [x] POC 폴더에 YouTube 링크 입력 페이지 생성 (`/poc/youtube-summary/page.tsx`)
- [x] 간단한 타이틀과 링크 입력 폼 UI 구현
- [x] YouTube 링크 파싱 함수 구현 (video_id 추출)
- [x] 요약 결과 확인 API 호출 함수 구현
- [x] 요약 요청 API 호출 함수 구현
- [x] 로딩 상태 관리 및 UI 구현

## 2. 요약 결과 페이지 구현
- [x] 요약 결과 페이지 생성 (`/poc/youtube-summary/[video-id]/page.tsx`)
- [x] 요약 결과 확인 API 연동
- [x] TypeScript 타입 정의 (API 응답 스키마 기반)

## 3. 요약 결과 UI 구현
- [x] 왼쪽 패널: 요약 결과 표시
  - [x] 3줄 핵심 요약 (`summary_3line_ko`) 파싱 및 박스 형태 UI
  - [x] 일반 요약 (`summary_general_ko`) 마크다운 렌더링
  - [x] 아티클 요약 (`summary_article_ko`) JSON 파싱 및 탭 형태 UI
  - [x] 사고 확장 노트 (`summary_qna_ko`) JSON 파싱 및 아코디언 형태 UI
- [x] 오른쪽 패널: YouTube 영상 표시
  - [x] YouTube 플레이어 컴포넌트 구현
  - [x] 영상 메타데이터 표시 (제목, 채널, 조회수, 업로드 날짜 등)

## 4. 타입 정의
- [x] API 응답 타입 정의 (`types/youtube-summary.ts`)
- [x] 요약 데이터 파싱 타입 정의
- [x] 프롬프트 버전별 확장 가능한 타입 구조 설계

## 5. 유틸리티 함수
- [x] YouTube 링크에서 video_id 추출 함수
- [x] JSON 파싱 헬퍼 함수들
- [x] 마크다운 렌더링 유틸리티

## 6. 스타일링
- [x] 반응형 레이아웃 구현
- [x] 로딩 애니메이션
- [x] 요약 결과 카드 스타일링
- [x] YouTube 플레이어 컨테이너 스타일링

## 7. 에러 처리
- [x] 잘못된 YouTube 링크 처리
- [x] API 에러 처리
- [x] 로딩 실패 시 사용자 피드백

## 8. 테스트
- [ ] 다양한 YouTube 링크 형식 테스트
- [ ] API 응답 파싱 테스트
- [ ] UI 반응형 테스트

---

**구현 우선순위:**
1. 기본 링크 입력 페이지
2. API 연동 및 타입 정의
3. 요약 결과 페이지 기본 구조
4. 핵심 요약 및 일반 요약 UI
5. 아티클 요약 및 사고 확장 노트 UI
6. YouTube 플레이어 및 메타데이터
7. 스타일링 및 에러 처리 