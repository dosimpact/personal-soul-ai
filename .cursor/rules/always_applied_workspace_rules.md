# Monorepo Structure Guidelines

## 프로젝트 구조
이 프로젝트는 모노레포 구조로 구성되어 있습니다:

```
PersonaSoul/
├── apps/                          # 애플리케이션들
│   ├── flin-ai-vision/              # 웹 기반 AI 채팅
│   ├── flin-ai-overmind/           
├── packages/                      # 공유 패키지들
│   ├── eslint-config/            # ESLint 설정
│   ├── jest-presets/             # Jest 프리셋
│   ├── logger/                   # 로깅 패키지
│   ├── typescript-config/        # TypeScript 설정
│   └── ui/                       # 공유 UI 컴포넌트
├── docs/                         # 문서
│   └── requirements/             # 요구사항 문서
└── .cursor/rules/                # Cursor 규칙들
```

## 개발 규칙

### 1. 앱별 독립성
- 각 앱은 독립적으로 실행 가능해야 함
- 앱 간 의존성은 packages를 통해 관리
- 공통 로직은 packages로 분리

### 2. 문서 구조
- 각 앱의 문서는 `apps/{app-name}/docs/` 에 위치
- 공통 문서는 루트 `docs/` 에 위치
- 요구사항 문서는 `docs/requirements/` 에 체계적으로 정리

### 3. 패키지 관리
- **패키지 매니저**: pnpm 사용 (npm 대신)
- 공통 설정은 packages로 분리
- 앱별 설정은 해당 앱 디렉토리에 유지
- 의존성은 루트 package.json에서 통합 관리
- pnpm install, pnpm add, pnpm remove 명령어 사용

### 4. 파일 위치 규칙
- 새로운 기능 개발 시 해당 앱 디렉토리 내에서 작업
- 공통 컴포넌트는 packages/ui로 이동
- 설정 파일은 packages/{config-type}로 이동

## 작업 시 고려사항
- 모노레포 구조를 이해하고 적절한 위치에 파일 생성
- 앱 간 의존성 최소화
- 공통 로직의 재사용성 고려
- 문서화의 일관성 유지
- pnpm을 사용한 의존성 관리 