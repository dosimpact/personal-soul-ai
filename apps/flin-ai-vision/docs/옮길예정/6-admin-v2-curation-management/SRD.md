# 큐레이션 관리(주제 관리) SRD

## 1. 개요

큐레이션 관리 시스템은 메인 홈페이지에 노출될 주제와 콘텐츠를 관리하는 어드민 기능입니다. 관리자는 주제를 생성하고, 각 주제에 최대 3개의 유튜브 영상을 연결하여 큐레이션을 구성할 수 있습니다.

## 2. 어드민 페이지 구조

### 2.1 왼쪽 패널 메뉴 구조
```
Admin V2
├── 큐레이션 관리 (현재 페이지)
```

### 2.2 서버 액션 기반 기능 분류
- **주제 관리**: `getAllCuration`, `getCurationById`, `updateCurationById`, `deleteCurationById`
- **주제 생성**: `createCuration`
- **콘텐츠 관리**: 유튜브 영상 검증 및 연결 (추가 구현 필요)

## 3. App Router 파일 생성 계획

### 3.1 URL 구조
```
app/[locale]/(admin)/admin-v2/curation-management/
├── page.tsx                    # 주제 관리 메인 페이지 (모달 포함)
├── error.tsx                  # 에러 페이지
└── loading.tsx                # 로딩 페이지
```

### 3.2 레이아웃 구조
- **공통 레이아웃**: `app/[locale]/(admin)/admin-v2/layout.tsx`
- **페이지별 레이아웃**: 각 페이지는 독립적인 레이아웃 사용

## 4. Container 파일 생성 계획

### 4.1 디렉터리 구조
```
containers/admin-v2/curation-management/
├── elements/                  # 공통 요소
│   ├── TopicCard.tsx         # 주제 카드 컴포넌트
│   ├── ContentInput.tsx      # 콘텐츠 입력 컴포넌트
│   ├── PrioritySelect.tsx    # 노출 순서 선택 컴포넌트
│   └── StatusToggle.tsx      # 노출 상태 토글 컴포넌트
├── widgets/                   # 완성된 블록 단위
│   ├── TopicListWidget.tsx   # 주제 목록 위젯
│   ├── TopicCreateModal.tsx  # 주제 생성 모달
│   ├── TopicEditModal.tsx    # 주제 수정 모달
│   └── ContentManageModal.tsx # 콘텐츠 관리 모달
├── hooks/                     # 페이지 내 공통 로직
│   ├── useTopicManagement.ts # 주제 관리 훅
│   ├── useContentValidation.ts # 콘텐츠 검증 훅
│   ├── useYouTubeValidation.ts # 유튜브 검증 훅
│   └── useModalManagement.ts # 모달 상태 관리 훅
├── types/                     # 페이지 내 공통 타입
│   ├── topic.ts              # 주제 관련 타입
│   ├── content.ts            # 콘텐츠 관련 타입
│   ├── validation.ts         # 검증 관련 타입
│   └── modal.ts              # 모달 관련 타입
├── utils/                     # 페이지 내 공통 유틸리티
│   ├── topicUtils.ts         # 주제 관련 유틸리티
│   ├── contentUtils.ts       # 콘텐츠 관련 유틸리티
│   └── validationUtils.ts    # 검증 관련 유틸리티
├── store/                     # 클라이언트 상태 관리
│   ├── topicStore.ts         # 주제 상태 관리
│   ├── contentStore.ts       # 콘텐츠 상태 관리
│   └── modalStore.ts         # 모달 상태 관리
└── CurationManagementContainer.tsx # 메인 컨테이너
```

## 5. 기능 상세 명세

### 5.1 주제 관리 페이지

#### 5.1.1 주제 생성 버튼
- **기능**: 주제 생성 모달 열기
- **위치**: 페이지 상단 우측
- **스타일**: 빨간색 버튼
- **동작**: 클릭 시 주제 생성 모달 표시

#### 5.1.2 주제 관리 리스트
- **기능**: 메인 홈페이지 노출 콘텐츠 관리
- **구성 요소**:
  - **노출순서**: 메인 홈페이지 노출 순서 관리
  - **주제 타이틀**: 주제 생성 시 입력한 제목 표시
  - **노출상태**: 토글 스위치로 노출/비노출 제어
  - **콘텐츠 추가/변경**: 콘텐츠 관리 모달 열기
  - **삭제**: 주제 삭제 기능

#### 5.1.3 노출상태 관리
- **초기값**: "미노출" (off 상태)
- **노출 조건**: 
  - 3개 콘텐츠가 모두 등록된 경우에만 노출 가능
  - 조건 미충족 시: "콘텐츠 추가/변경이 되지않아 노출" 알림

#### 5.1.4 삭제 기능
- **확인 다이얼로그**: "삭제 시 복구 불가합니다. 삭제 하시겠습니까?"
- **옵션**: 취소/삭제
- **성공 메시지**: "삭제되었습니다."

### 5.2 주제 생성 모달

#### 5.2.1 모달 구성
- **제목**: "주제 생성"
- **크기**: 중간 크기 모달
- **위치**: 화면 중앙
- **배경**: 반투명 오버레이

#### 5.2.2 입력 필드
- **주제 타이틀**:
  - 제한: 없음
  - 권장 길이: 15-25자
  - 최대 길이: 25자 (공백 포함)
  - 필수 입력

- **서브 타이틀**:
  - 제한: 없음
  - 권장 길이: 15-25자
  - 최대 길이: 35자 (공백 포함)
  - 필수 입력

- **노출 순서**:
  - 초기값: "선택"
  - 옵션: 1, 2, 3
  - 필수 선택

#### 5.2.3 저장 기능
- **초기 상태**: 활성화
- **성공 시**: "저장되었습니다." → 모달 닫기 및 목록 새로고침
- **실패 시**:
  - 주제 타이틀 미입력: "1-1 메시지"
  - 서브 타이틀 미입력: "2-1 메시지"
  - 노출 순서 미선택: "3-1 메시지"

#### 5.2.4 모달 닫기
- **X 버튼**: 우상단 닫기 버튼
- **취소 버튼**: 하단 취소 버튼
- **배경 클릭**: 모달 외부 클릭 시 닫기

### 5.3 콘텐츠 추가/변경 모달

#### 5.3.1 모달 구성
- **제목**: "콘텐츠 추가/변경"
- **크기**: 큰 크기 모달
- **위치**: 화면 중앙
- **배경**: 반투명 오버레이

#### 5.3.2 콘텐츠 입력 (미등록 상태)
- **입력 필드**: 유튜브 영상 링크 입력 박스
- **등록하기 버튼**: 클릭 시 검증 수행

#### 5.3.3 유튜브 URL 검증
- **성공 조건**: 올바른 유튜브 URL
- **실패 조건**:
  - 잘못된 URL: "https://www.youtube.com/ 또는 h 링크를 입력해주세요"
  - 1시간 이상 영상: "1시간 이상의 영상으로 등록이 불가해요"
  - 비공개 영상: "요약이 불가한 영상이에요"
  - 내부 문제: "지금 잠시 연결이 불안정해요. 다시 시도해주세요"

#### 5.3.4 콘텐츠 등록 상태
- **표시**: 등록된 유튜브 영상 링크 노출
- **입력 박스**: 비활성화
- **변경하기 버튼**: 클릭 시 미등록 상태로 변경

#### 5.3.5 저장 기능
- **3개 콘텐츠 모두 입력**: "저장되었습니다." → 모달 닫기 및 목록 새로고침
- **미완성**: "모든 콘텐츠를 등록해주세요"

#### 5.3.6 모달 닫기
- **X 버튼**: 우상단 닫기 버튼
- **취소 버튼**: 하단 취소 버튼
- **배경 클릭**: 모달 외부 클릭 시 닫기

## 6. 데이터베이스 스키마

### 6.1 Curation 테이블
```sql
CREATE TABLE curation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,           -- 주제 타이틀
  subtitle VARCHAR(255),                  -- 서브 타이틀
  priority INTEGER NOT NULL,             -- 노출 순서 (1, 2, 3)
  active BOOLEAN DEFAULT false,           -- 노출 상태
  video_ids JSON,                         -- 연결된 유튜브 영상 ID 배열
  version INTEGER DEFAULT 1,             -- 버전 관리
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  deleted_at TIMESTAMP WITH TIME ZONE    -- 소프트 삭제
);
```

## 7. 구현 TODO 체크리스트

### 7.1 서버 액션 구현
- [ ] 유튜브 URL 검증 액션 구현 (추후 구현)
- [ ] 유튜브 영상 메타데이터 조회 액션 구현 (추후 구현)
- [x] 콘텐츠 연결/해제 액션 구현 (updateCurationById 활용)
- [x] 주제 노출 상태 업데이트 액션 구현 (updateCurationById 활용)

### 7.2 App Router 구현
- [x] `/curation-management/page.tsx` - 주제 관리 메인 페이지 (모달 포함)
- [x] 에러 및 로딩 페이지 구현

### 7.3 Container 구현
- [x] `CurationListWidget.tsx` - 주제 목록 위젯
- [x] `CreateCurationModal.tsx` - 주제 생성 모달
- [x] `ManageContentModal.tsx` - 콘텐츠 관리 모달
- [x] 공통 요소 컴포넌트들 구현 (CurationCard, ContentInputField, PriorityInput)

### 7.4 훅 구현
- [x] `useCurationManagement.ts` - 주제 CRUD 로직
- [ ] `useContentValidation.ts` - 콘텐츠 검증 로직 (추후 구현)
- [ ] `useYouTubeValidation.ts` - 유튜브 API 연동 (추후 구현)
- [x] `useModalState.ts` - 모달 상태 관리

### 7.5 타입 정의
- [x] 주제 관련 타입 정의
- [x] 콘텐츠 관련 타입 정의
- [x] 검증 관련 타입 정의
- [x] 모달 관련 타입 정의
- [x] 폼 상태 타입 정의

### 7.6 유틸리티 구현
- [x] 주제 관련 유틸리티 함수 (useCurationManagement 훅에 포함)
- [x] 콘텐츠 관련 유틸리티 함수 (useCurationManagement 훅에 포함)
- [ ] 검증 관련 유틸리티 함수 (추후 구현)
- [ ] URL 파싱 및 검증 함수 (추후 구현)

### 7.7 상태 관리
- [x] 주제 상태 관리 (useCurationManagement 훅 활용)
- [x] 콘텐츠 상태 관리 (useCurationManagement 훅 활용)
- [x] 모달 상태 관리 (useModalState 훅 + 기존 confirm modal store 활용)
- [x] 폼 상태 관리 (모달 내부 useState 활용)

### 7.8 UI/UX 구현
- [x] 반응형 디자인 적용 (Tailwind CSS 활용)
- [x] 로딩 상태 표시 (스켈레톤 UI)
- [x] 에러 상태 처리 (Toast 메시지)
- [x] 성공/실패 토스트 메시지 (sonner)
- [x] 확인 다이얼로그 구현 (기존 ConfirmModal 활용)
- [x] 모달 애니메이션 및 트랜지션 (Radix UI Dialog)
- [x] 모달 접근성 개선 (Radix UI Dialog 기본 제공)


