# AI Chat Web Docker

AI Chat Web 앱을 위한 Docker 설정입니다.

## 사용법

### 1. Docker 이미지 빌드

```bash
# 최신 버전으로 빌드
pnpm docker:build

# 또는 직접 실행
docker build -t ehdudtkatka/flin-ai-vision:latest -f docker/Dockerfile .
```

### 2. Docker 이미지 실행

```bash
# 기본 포트(3000)로 실행
pnpm docker:run

# 또는 직접 실행
docker run -p 3000:3000 -e PORT=3000 ehdudtkatka/flin-ai-vision

# 다른 포트로 실행
PORT=4000 pnpm docker:run
```

### 3. Docker Compose 사용

```bash
# 서비스 시작
pnpm docker:compose:up

# 백그라운드에서 서비스 시작
pnpm docker:compose:up:d

# 서비스 중지
pnpm docker:compose:down
```

### 4. Docker Hub 배포

```bash
# 전체 배포 프로세스 (빌드 + 푸시 + 버전 업데이트)
pnpm docker:deploy 1.0.0

# 개별 단계
pnpm docker:build    # 이미지 빌드
pnpm docker:push     # Docker Hub에 푸시
```

## 환경 변수

- `PORT`: 서버 포트 (기본값: 3000)
- `NODE_ENV`: 환경 설정 (기본값: production)

## 이미지 태그

- `ehdudtkatka/flin-ai-vision:latest`: 최신 버전
- `ehdudtkatka/flin-ai-vision:1.0.0`: 특정 버전

## 주의사항

- Docker 이미지는 Next.js 앱을 포함합니다
- 프로덕션 환경에서 실행됩니다
- 포트 3000이 기본으로 노출됩니다
