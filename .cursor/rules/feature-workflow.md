## Feature Workflow Rules (Cursor 전용)

본 규칙은 새 기능(Feature)을 설계→계획→질의→재계획→구현→테스트의 순으로 일관되게 진행하기 위한 Cursor 표준 작업 흐름입니다. 앱별 문서 위치 규칙과 단계별 산출물, 파일 템플릿을 포함합니다.

### 1) 문서 위치 규칙
- 앱별 기능 문서: `apps/{app-name}/docs/requirements/{num.feature-name}/`
- 공통(앱 범위를 넘는) 기능 문서: `docs/requirements/{num.feature-name}/`
- `{num.feature-name}` 예: `3-admin`, `7-youtube-classifier`

주의: 기존 규칙은 `requirements`(복수)를 사용합니다. 혼동을 피하기 위해 반드시 `requirements` 폴더를 사용하세요.

### 2) 단계와 산출물(파일명 고정)
1. 요구사항 수립단계 → `1.SRD.md`
2. 구현 계획 수립단계 → `2.Plan-and-Checklist.md`
   - 2.1 하위 작성 규칙 포함 → `2.1.Writing-Rules.md`
3. 질문 단계(모호점 확정 요청) → `3.Open-Questions.md`
4. 구현 재수립 단계 → `4.Re-Plan.md`
5. 구현 단계(로그 및 체크박스 반영) → `5.Implementation-Log.md`
6. 테스트 단계(체크리스트 생성/검증) → `6.Test-Checklist.md`

각 단계는 상기 파일로만 관리하며, 완료 시 체크박스와 상태 필드를 업데이트합니다.

### 3) Cursor 수행 원칙
- 새 기능 시작 시, 대상 경로에 위 6개 파일을 생성(없으면 템플릿으로 자동 추가)하고 메타 정보를 채웁니다.
- 계획(2단계) 작성 직후, 모호사항을 `3.Open-Questions.md`에 작성하여 결정이 필요한 항목을 명시합니다.
- 사용자 결정이 내려지면 `4.Re-Plan.md`에 변경 요약과 영향도를 반영하고, `2.Plan-and-Checklist.md`의 체크리스트를 동기화합니다.
- 구현 중에는 `5.Implementation-Log.md`에 변경 내역과 체크리스트 진행 상황을 기록하고, 완료 시 체크박스(✓)로 표시합니다.
- 테스트는 `6.Test-Checklist.md`에 정의된 시나리오/케이스 기준으로 수행하며, `pnpm`으로 테스트를 실행합니다.

### 4) 파일 템플릿

#### 4.1 `1.SRD.md`
```
# 1. SRD (Software Requirements Document)

- Feature ID: {num.feature-name}
- App: {app-name or Global}
- Owner: {name}
- Status: Draft | In-Review | Final
- Created: {YYYY-MM-DD}

## 배경
{문제 상황, 비즈니스 맥락}

## 목표
- {정량/정성 목표}

## 범위
- In Scope: {항목 나열}
- Out of Scope: {항목 나열}

## 사용자 시나리오
- {Actor}가 {행동}하면 {기대 결과}

## 요구사항
- 기능 요구사항: 
  - [ ] FR-1: {설명}
  - [ ] FR-2: {설명}
- 비기능 요구사항:
  - [ ] NFR-1: {성능/보안/운영}

## 데이터/모델 개요
- {주요 엔티티/스키마/외부 시스템}

## 성공 지표
- {KPI, 측정 방법}

## 제약/가정/리스크
- {항목}
```

#### 4.2 `2.Plan-and-Checklist.md`
```
# 2. 구현 계획 및 체크리스트

- Feature ID: {num.feature-name}
- 설계 기준: `1.SRD.md`
- 상태: Draft | Ready | In-Progress | Blocked | Done

## 아키텍처 개요
- {모듈/레이어/의존성 다이어그램 요약}

## 구현 태스크 분해
- [ ] T1: {설명} (Owner: {name})
- [ ] T2: {설명}

## 파일/모듈 변경 목록(예상)
- `{path/to/file.ts}`: {변경 요약}

## 마이그레이션/배포 고려사항
- {DB, env, 인프라}

## 리스크와 대응
- {리스크} → {완화책}

## 완료 정의(DoD)
- [ ] 모든 체크리스트 완료
- [ ] 테스트 통과 및 커버리지 기준 충족
- [ ] 문서 최신화(`SRD`, `Re-Plan`, `Test-Checklist`)
```

#### 4.3 `2.1.Writing-Rules.md`
```
# 2.1 구현 작성 규칙

## 코드 원칙
- 독립 모듈화(NestJS: 모듈 간 사이드이펙트 금지)
- 명확한 네이밍과 가드/에러 처리 일관성

## 테스트 원칙
- 단위/통합/E2E 구분, 재현 가능한 입력 데이터 사용

## 커밋/PR 규칙
- Conventional Commits 또는 유사 규칙 사용
- PR에 영향 범위/테스트 방법/스크린샷 포함

## 문서 동기화
- 계획 변경 시 `4.Re-Plan.md` 먼저 업데이트 → 체크리스트 동기화
```

#### 4.4 `3.Open-Questions.md`
```
# 3. Open Questions (결정 요청 목록)

- Feature ID: {num.feature-name}
- 요청자: Cursor
- 상태: Open | Partially-Resolved | Resolved

| 카테고리 | 질문 | 제안 옵션 | 우선순위 | 데드라인 | 결정 | 메모 |
|---|---|---|---|---|---|---|
| API | {무엇을?} | A/B | High | {YYYY-MM-DD} | {선택} | {비고} |

## 필요 결정 요약
- {핵심 3~5개 Bullet}
```

#### 4.5 `4.Re-Plan.md`
```
# 4. 재계획(결정 반영)

## 변경 요약
- {무엇이, 왜, 어떻게 바뀌었는지}

## 체크리스트 업데이트
- [ ] {업데이트된 항목}

## 영향도
- 코드/테스트/배포 영향: {요약}

## 새 리스크/오픈 이슈
- {항목}
```

#### 4.6 `5.Implementation-Log.md`
```
# 5. 구현 로그

## 일일/스프린트 진행
- {YYYY-MM-DD}: {핵심 작업/이슈/차단 요소}

## 주요 변경 내역
- `{path/to/file.ts}`: {요약}

## 관련 PR/커밋
- PR: [{제목}](링크)
- Commit: {sha} - {메시지}

## 체크리스트 진행
- [x] T1
- [ ] T2
```

#### 4.7 `6.Test-Checklist.md`
```
# 6. 테스트 체크리스트

## 테스트 전략
- 단위(Unit) / 통합(Integration) / E2E 구성

## 시나리오
- [ ] S1: {시나리오} (예상 결과: {…})
- [ ] S2: {시나리오}

## 비기능 테스트
- [ ] 성능 {지표/한계}
- [ ] 보안 {항목}

## 실행
- 명령: `pnpm test` 또는 앱별 스크립트
- 결과 요약: {통과율, 커버리지}
```

### 5) 운영 규칙(요약)
- 파일명/단계는 위 표준만 사용합니다.
- 앱별 문서는 해당 앱 폴더 하위 `docs/requirements/`에, 공통 문서는 루트 `docs/requirements/`에 생성합니다.
- 질문이 생기면 먼저 `3.Open-Questions.md`에 기록 후 사용자 결정 요청을 진행합니다.
- 결정 반영은 항상 `4.Re-Plan.md`를 경유하여 계획과 체크리스트를 동기화합니다.
- 구현 종료 시 체크리스트(DoD 포함)와 테스트 결과를 최신화합니다.








