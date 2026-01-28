# AI Chat Web Dockerfile
# 빌드: docker build -t flin-ai-vision:latest -t ehdudtkatka/flin-ai-vision:1.0.0 -f docker/Dockerfile .
# 실행: docker run -p ${PORT:-3000}:${PORT:-3000} -e PORT=${PORT:-3000} flin-ai-vision
# 푸시: docker push ehdudtkatka/flin-ai-vision:1.0.0 && docker push ehdudtkatka/flin-ai-vision:latest

# Node.js 20 기반 (Ubuntu 22.04 LTS)
FROM node:20 AS base

# 필요한 도구들 설치
RUN apt-get update && \
    apt-get install -y \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# pnpm 설치
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@latest --activate

# 빌드 단계
FROM base AS builder
WORKDIR /app

# 의존성 파일만 먼저 복사 (캐시 최적화)
# 모노레포: lockfile이 없어도 pnpm install은 작동함
COPY package.json ./

# 의존성 설치 (lockfile이 없으면 최신 버전으로 설치)
RUN pnpm install --no-frozen-lockfile

# 소스 코드 복사
COPY . .

# 빌드 타임 환경변수 설정 (NEXT_PUBLIC_ 접두사가 있는 변수들은 빌드 시에 번들에 포함됨)
ARG NEXT_PUBLIC_AMPLITUDE_API_KEY
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_FLIN_AI_SUPABASE_URL
ARG NEXT_PUBLIC_FLIN_AI_SUPABASE_ANON_KEY

# 환경변수를 빌드 타임에 설정
ENV NEXT_PUBLIC_AMPLITUDE_API_KEY=$NEXT_PUBLIC_AMPLITUDE_API_KEY
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
ENV NEXT_PUBLIC_FLIN_AI_SUPABASE_URL=$NEXT_PUBLIC_FLIN_AI_SUPABASE_URL
ENV NEXT_PUBLIC_FLIN_AI_SUPABASE_ANON_KEY=$NEXT_PUBLIC_FLIN_AI_SUPABASE_ANON_KEY

# 빌드 실행
RUN pnpm build

# 빌드 결과 확인
RUN ls -la .next/

# 프로덕션 단계
FROM base AS production
WORKDIR /app

# 프로덕션 의존성만 설치
COPY package.json ./
RUN pnpm install --prod --no-frozen-lockfile && pnpm store prune

# 빌드된 앱과 필요한 파일들만 복사
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.mjs .
COPY --from=builder /app/package.json .

# 환경 변수 설정
ENV NODE_ENV=production
ENV PORT=3000

# 포트 노출 (ENV PORT 변수 사용)
EXPOSE $PORT

# 헬스체크 추가
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:${PORT}/api/health || exit 1

# 앱 실행
CMD ["pnpm", "start"]
