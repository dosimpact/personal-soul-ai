# YouTube Script Downloader Dockerfile
# 빌드: docker build -t flin-ai-overmind:latest -t ehdudtkatka/flin-ai-overmind:1.5.0 -f docker/Dockerfile .
# 실행: docker run -p ${PORT:-3000}:${PORT:-3000} -e PORT=${PORT:-3000} flin-ai-overmind
# 푸시: docker push ehdudtkatka/flin-ai-overmind:1.5.0 && docker push ehdudtkatka/flin-ai-overmind:latest

# 노드 기본 이미지
FROM node:20-slim AS base

# 필요한 도구들 설치 (Python 3.12 추가)
RUN apt-get update && apt-get install -y \
    wget \
    build-essential \
    zlib1g-dev \
    libncurses5-dev \
    libgdbm-dev \
    libnss3-dev \
    libssl-dev \
    libreadline-dev \
    libffi-dev \
    libsqlite3-dev \
    ffmpeg \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Python 3.12 소스에서 컴파일 설치
RUN cd /tmp && \
    wget https://www.python.org/ftp/python/3.12.7/Python-3.12.7.tgz && \
    tar -xzf Python-3.12.7.tgz && \
    cd Python-3.12.7 && \
    ./configure --enable-optimizations --prefix=/usr/local && \
    make -j $(nproc) && \
    make altinstall && \
    cd / && \
    rm -rf /tmp/Python-3.12.7*

# Python 3.12를 기본으로 설정
RUN update-alternatives --install /usr/bin/python3 python3 /usr/local/bin/python3.12 1
RUN update-alternatives --install /usr/bin/pip3 pip3 /usr/local/bin/pip3.12 1

# Python 가상환경 생성 및 설정
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --upgrade pip

# yt-dlp 설치 (최신 버전)
RUN pip install yt-dlp

# pnpm 설치
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@latest --activate

# 빌드 단계
FROM base AS builder
WORKDIR /app

# 소스 코드 복사 (상대 경로 사용)
COPY package.json .
COPY . .

# 의존성 설치 및 빌드
RUN pnpm install
RUN cd ./node_modules/youtube-dl-exec/scripts && \
    node preinstall.mjs && \
    node postinstall.js
RUN pnpm build

# 빌드 결과 확인
RUN ls -la dist/

# 프로덕션 단계
FROM base AS production
WORKDIR /app

# 빌드된 앱과 노드 모듈 복사
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json .
COPY --from=builder /app/src ./src

# Youtube-dl-exec 스크립트 설치
RUN cd ./node_modules/youtube-dl-exec/scripts && \
    node preinstall.mjs && \
    node postinstall.js

# 임시 디렉토리 생성
RUN mkdir -p /app/temp_subtitles && chmod 777 /app/temp_subtitles

# 환경 변수 설정
ENV NODE_ENV=production
ENV PORT=4000

# Database Configuration
ENV RAW_DB_HOST=localhost
ENV RAW_DB_PORT=5432
ENV RAW_DB_USERNAME=postgres
ENV RAW_DB_DATABASE=postgres
ENV RAW_DB_PASSWORD=

# OpenAI Configuration
ENV OPENAI_API_KEY=
ENV OPENAI_MODEL=gpt-4.1-nano
ENV OPENAI_MAX_TOKENS=32768


# 포트 노출 (환경변수에서 가져옴)
EXPOSE ${PORT}

# 앱 실행
CMD ["node", "dist/main"] 