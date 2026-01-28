# 프로필 페이지 SRD (Software Requirements Document)

## 1. 프로필 페이지 구조

### 1.1 페이지 개요
- **목적**: 사용자의 개인정보 관리 및 프로필 설정
- **접근 권한**: 로그인한 사용자만 접근 가능
- **URL**: `/[locale]/(log-in)/profile`

### 1.2 주요 기능 섹션
1. **사용자 기본 정보**
   - 프로필 이미지 (아바타)
   - 닉네임 (username)
   - 이메일 주소

2. **직무 정보**
   - 현재 직무 표시
   - 직무 수정 기능

3. **관심사 관리**
   - 관심사 태그 표시 (최대 5개)
   - 관심사 수정 기능

4. **마케팅 정보 수신 설정**
   - 이메일 수신 동의
   - SMS 수신 동의
   - 약관 보기 링크
   - 설정 변경/취소 기능

5. **계정 관리**
   - 회원탈퇴 기능

## 2. App Router 파일 생성 계획

### 2.1 파일 구조
```
app/[locale]/(log-in)/profile/
├── page.tsx                    # 메인 프로필 페이지
└── marketing/
    └── page.tsx               # 마케팅 설정 페이지
```

### 2.2 URL 매핑
- `/profile` → 메인 프로필 페이지
- `/profile/marketing` → 마케팅 설정 페이지

### 2.3 모달 구조 (페이지 라우팅 대신 모달 사용)
- 관심사 변경 모달: 메인 프로필 페이지에서 모달로 표시
- 직무 변경 모달: 메인 프로필 페이지에서 모달로 표시

### 2.4 덕 패턴 적용
- **모달 관련 로직 통합**: `modal/` 디렉터리 하위에 관련 로직들을 모두 집중
- **관심사와 직무 모달 공통화**: 동일한 패턴의 태그 선택 로직을 공유
- **타입 안전성**: TypeScript를 활용한 덕 타이핑으로 런타임 안전성 확보

## 3. Container 파일 생성 계획

### 3.1 Container 디렉터리 구조
```
containers/profile/
├── elements/                  # 공통 요소
│   ├── profile-avatar.tsx    # 프로필 아바타 컴포넌트
│   ├── profile-section.tsx   # 섹션 래퍼 컴포넌트
│   ├── edit-button.tsx       # 수정 버튼 컴포넌트
│   └── marketing-checkbox.tsx # 마케팅 체크박스 컴포넌트
├── modal/                     # 모달 관련 (덕 패턴 적용)
│   ├── elements/             # 모달 공통 요소
│   │   ├── modal.tsx         # 공통 모달 컴포넌트
│   │   ├── tag-selector.tsx  # 태그 선택 컴포넌트
│   │   └── close-button.tsx  # 모달 닫기 버튼 컴포넌트
│   ├── widgets/              # 모달 위젯
│   │   ├── job-edit-modal.tsx    # 직무 변경 모달 위젯
│   │   └── interests-edit-modal.tsx # 관심사 변경 모달 위젯
│   ├── hooks/                # 모달 관련 훅
│   │   ├── use-modal.ts      # 모달 상태 관리
│   │   ├── use-tag-selection.ts # 태그 선택 로직
│   │   ├── use-job-edit.ts   # 직무 수정 로직
│   │   └── use-interests-edit.ts # 관심사 수정 로직
│   ├── types/                # 모달 관련 타입
│   │   ├── modal.types.ts    # 모달 관련 타입
│   │   ├── job.types.ts      # 직무 관련 타입
│   │   └── interests.types.ts # 관심사 관련 타입
│   └── utils/                # 모달 관련 유틸리티
│       ├── modal.utils.ts    # 모달 관련 유틸리티
│       ├── job.utils.ts      # 직무 관련 유틸리티
│       └── interests.utils.ts # 관심사 관련 유틸리티
├── widgets/                   # 완성된 블록 단위
│   ├── user-info-widget.tsx  # 사용자 기본 정보 위젯
│   ├── job-info-widget.tsx   # 직무 정보 위젯
│   ├── interests-widget.tsx  # 관심사 위젯
│   ├── marketing-widget.tsx  # 마케팅 설정 위젯
│   └── account-widget.tsx    # 계정 관리 위젯
├── hooks/                     # 페이지 내 공통 로직
│   ├── use-profile.ts        # 프로필 데이터 관리
│   └── use-marketing.ts      # 마케팅 설정 로직
├── types/                     # 페이지 내 공통 타입
│   ├── profile.types.ts      # 프로필 관련 타입
│   └── marketing.types.ts    # 마케팅 관련 타입
├── utils/                     # 페이지 내 공통 유틸리티
│   ├── profile.utils.ts      # 프로필 관련 유틸리티
│   └── validation.utils.ts   # 유효성 검사 유틸리티
└── store/                     # 클라이언트 상태 관리
    └── profile.store.ts      # 프로필 상태 관리 (Zustand)
```

### 3.2 서버 액션 계획 (Mocking 함수)
```
actions/profile/
├── profile.mock.ts            # 프로필 관련 Mocking 함수들
├── get-profile.mock.ts        # 프로필 정보 조회 Mock
├── update-job.mock.ts         # 직무 정보 수정 Mock
├── update-interests.mock.ts   # 관심사 수정 Mock
├── update-marketing.mock.ts   # 마케팅 설정 수정 Mock
├── delete-account.mock.ts     # 회원탈퇴 Mock
└── types.ts                   # 액션 관련 타입
```

## 4. 데이터 모델

### 4.1 Profile 테이블 (기존)
```typescript
interface Profile {
  id: string;                    // 사용자 ID
  avatar_url: string | null;     // 프로필 이미지 URL
  full_name: string | null;      // 전체 이름
  username: string | null;       // 닉네임
  job: Array<string> | null;     // 직무 (Array<string>으로 저장)
  interests: Array<string> | null; // 관심사 배열 (Array<string>으로 저장)
  inflow_channels: Json | null;  // 유입 채널
  website: string | null;        // 웹사이트
  is_admin: boolean | null;      // 관리자 여부
  created_at: string | null;     // 생성일
  updated_at: string | null;     // 수정일
}
```

### 4.2 마케팅 설정 타입
```typescript
interface MarketingPreferences {
  email_marketing: boolean;      // 이메일 마케팅 수신
  sms_marketing: boolean;        // SMS 마케팅 수신
}
```

### 4.3 직무 옵션 (단순화)
```typescript
// 직무는 Array<string>으로 저장되며, 첫 번째 요소가 주 직무
const JOB_OPTIONS: string[] = [
  "프론트엔드 개발자",
  "백엔드 개발자", 
  "QA",
  "AI 엔지니어",
  "모바일 앱 개발자",
  "보안",
  "데이터 사이언티스트",
  "프로덕트 디자이너",
  "BX 디자이너",
  "콘텐츠 디자이너",
  "영상 디자이너",
  "UI/UX 디자이너",
  "PO",
  "서비스 기획자",
  "PM",
  "UX 라이터",
  "UX 리서처",
  "기타 IT직군",
  "학생"
];
```

### 4.4 관심사 옵션 (단순화)
```typescript
// 관심사는 Array<string>으로 저장
const INTEREST_OPTIONS: string[] = [
  "개발",
  "엔지니어링",
  "제품관리",
  "디자인",
  "산업동향",
  "컨퍼런스",
  "오픈소스",
  "마케팅",
  "비즈니스",
  "AI트렌드",
  "AI활용",
  "데이터",
  "보안",
  "정책/규제/윤리"
];
```

### 4.5 모달 상태 타입 (단순화)
```typescript
interface ModalState {
  isOpen: boolean;
  type: 'job' | 'interests' | null;
}

interface TagSelectionState {
  selectedItems: string[];
  minSelection: number;
  maxSelection: number;
}
```

## 5. 주요 기능 상세

### 5.1 프로필 이미지
- **표시**: 원형 아바타로 표시
- **기본값**: 컬러풀한 픽셀 패턴 (현재 이미지와 동일)
- **수정**: 클릭 시 이미지 업로드 모달 (향후 구현)

### 5.2 직무 관리
- **표시**: "프론트엔드 개발자" 형태로 표시
- **수정**: "수정" 버튼 클릭 시 직무 변경 모달 표시
- **모달 구조**: 
  - 제목: "직무 변경"
  - 안내문: "직무 맞춤 콘텐츠를 추천해드릴게요."
  - 카테고리별 직무 태그 선택 (개발, 디자인, 기획, 기타)
  - 선택 완료 버튼
  - X 버튼으로 모달 닫기

### 5.3 관심사 관리
- **표시**: 태그 형태로 최대 5개 표시
- **수정**: "수정" 버튼 클릭 시 관심사 변경 모달 표시
- **모달 구조**:
  - 제목: "관심사 변경하기"
  - 안내문: "3~6개 선택해주세요. 딱 맞는 컨텐츠를 보여드릴게요."
  - 관심사 태그 그리드 선택 (최소 3개, 최대 6개)
  - 선택 완료 버튼
  - X 버튼으로 모달 닫기

### 5.4 마케팅 설정
- **이메일 수신**: 체크박스로 설정
- **SMS 수신**: 체크박스로 설정
- **약관 보기**: 링크로 별도 페이지 연결
- **변경/취소**: 설정 변경 시 변경/취소 버튼 표시

### 5.5 모달 공통 기능
- **배경**: 반투명 다크 그레이 배경 (오버레이)
- **모달 크기**: 중간 크기 모달 (너비 고정)
- **위치**: 화면 중앙 배치
- **닫기**: X 버튼 또는 배경 클릭으로 닫기
- **애니메이션**: 페이드인/아웃 효과

### 5.6 직무 변경 모달 상세
- **카테고리별 그룹핑**: 개발, 디자인, 기획, 기타 섹션으로 분류
- **선택 방식**: 단일 선택 (라디오 버튼 형태)
- **선택 상태 표시**: 보라색 배경에 흰색 체크마크
- **버튼 상태**: 선택 완료 버튼은 항상 활성화

### 5.7 관심사 변경 모달 상세
- **선택 제한**: 최소 3개, 최대 6개 선택
- **그리드 레이아웃**: 4열 그리드로 태그 배치
- **선택 상태 표시**: 보라색 배경에 흰색 체크마크
- **버튼 상태**: 조건 만족 시에만 "선택 완료" 버튼 활성화
- **유효성 검사**: 실시간으로 선택 개수 확인

## 6. 구현 TODO 체크리스트

### 6.1 서버 액션 구현 (Mocking 함수)
- [x] `types.ts` - 액션 응답 타입 정의
- [x] `get-profile.mock.ts` - 프로필 정보 조회 Mock
- [x] `update-job.mock.ts` - 직무 정보 수정 Mock (Array<string>)
- [x] `update-interests.mock.ts` - 관심사 수정 Mock (Array<string>)
- [x] `update-marketing.mock.ts` - 마케팅 설정 수정 Mock
- [x] `delete-account.mock.ts` - 회원탈퇴 Mock

### 6.2 타입 정의
- [x] `profile.types.ts` - 프로필 관련 타입 정의 (Array<string> 적용)
- [x] `marketing.types.ts` - 마케팅 관련 타입 정의
- [x] `modal/types/modal.types.ts` - 모달 관련 타입 정의
- [x] `modal/types/job.types.ts` - 직무 옵션 타입 정의 (단순화)
- [x] `modal/types/interests.types.ts` - 관심사 옵션 타입 정의 (단순화)
- [x] 서버 액션 Mock 타입 정의

### 6.3 유틸리티 함수
- [x] `profile.utils.ts` - 프로필 관련 유틸리티
- [x] `validation.utils.ts` - 폼 유효성 검사
- [x] `modal/utils/modal.utils.ts` - 모달 관련 유틸리티
- [x] `modal/utils/job.utils.ts` - 직무 관련 유틸리티
- [x] `modal/utils/interests.utils.ts` - 관심사 관련 유틸리티

### 6.4 상태 관리
- [x] `profile.store.ts` - Zustand를 이용한 프로필 상태 관리
- [x] `modal/store/modal.store.ts` - 모달 상태 관리 (Zustand, 덕 패턴)

### 6.5 컴포넌트 구현
- [x] `profile-avatar.tsx` - 프로필 아바타 컴포넌트
- [x] `profile-section.tsx` - 섹션 래퍼 컴포넌트
- [x] `edit-button.tsx` - 수정 버튼 컴포넌트
- [x] `marketing-checkbox.tsx` - 마케팅 체크박스 컴포넌트
- [x] `modal/elements/modal.tsx` - 공통 모달 컴포넌트
- [x] `modal/elements/tag-selector.tsx` - 태그 선택 컴포넌트
- [x] `modal/elements/close-button.tsx` - 모달 닫기 버튼 컴포넌트

### 6.6 위젯 구현
- [x] `user-info-widget.tsx` - 사용자 기본 정보 위젯
- [x] `job-info-widget.tsx` - 직무 정보 위젯 (Array<string> 첫 번째 요소 표시)
- [x] `interests-widget.tsx` - 관심사 위젯 (Array<string> 표시)
- [x] `marketing-widget.tsx` - 마케팅 설정 위젯
- [x] `account-widget.tsx` - 계정 관리 위젯
- [x] `modal/widgets/job-edit-modal.tsx` - 직무 변경 모달 위젯
- [x] `modal/widgets/interests-edit-modal.tsx` - 관심사 변경 모달 위젯

### 6.7 훅 구현
- [x] `use-profile.ts` - 프로필 데이터 관리 훅
- [x] `use-marketing.ts` - 마케팅 설정 로직 훅
- [x] `modal/hooks/use-modal.ts` - 모달 상태 관리 훅
- [x] `modal/hooks/use-tag-selection.ts` - 태그 선택 로직 훅 (덕 패턴)
- [x] `modal/hooks/use-job-edit.ts` - 직무 수정 로직 훅 (덕 패턴)
- [x] `modal/hooks/use-interests-edit.ts` - 관심사 수정 로직 훅 (덕 패턴)

### 6.8 페이지 구현
- [x] `app/[locale]/(log-in)/profile/page.tsx` - 메인 프로필 페이지 (모달 포함)
- [x] `app/[locale]/(log-in)/profile/marketing/page.tsx` - 마케팅 설정 페이지

### 6.9 스타일링
- [ ] Tailwind CSS를 이용한 반응형 디자인
- [ ] 접근성 개선


## 7. 기술 스택

- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **상태 관리**: Zustand
- **폼 검증**: Zod
- **UI 컴포넌트**: shadcn/ui
- **패키지 매니저**: pnpm
- **데이터 페칭**: React Query
- **백엔드**: Supabase
- **서버 액션**: Next.js Server Actions
