
# YouTube Script Downloader

YouTube 스크립트 다운로드 및 AI 요약 생성 API 서비스입니다. YouTube 동영상의 자막을 다운로드하고, OpenAI GPT를 활용하여 콘텐츠를 요약하며, 다양한 플랫폼에 발행할 수 있는 NestJS 기반 서비스입니다.

## 🚀 주요 기능

- **YouTube 스크립트 다운로드**: youtube-dl-exec를 사용한 다국어 자막 다운로드
- **채널 비디오 정보 수집**: YouTube 채널의 모든 비디오 메타데이터 수집
- **AI 요약 생성**: OpenAI GPT를 활용한 스크립트 요약 및 분석
- **콘텐츠 발행**: Notion, Ghost, Thread 등 다양한 플랫폼에 자동 발행
- **데이터베이스 관리**: PostgreSQL을 통한 체계적인 데이터 저장 및 관리

## 🛠️ 기술 스택

- **Backend**: NestJS, TypeScript
- **Database**: PostgreSQL, TypeORM
- **AI**: OpenAI GPT API
- **YouTube**: youtube-dl-exec, yt-dlp
- **Container**: Docker, Docker Compose
- **Validation**: Zod
- **Configuration**: @nestjs/config

## 📚 문서 구조

### 🎯 온보딩 가이드
- **[QUICKSTART.md](docs/QUICKSTART.md)** - 30분 완성 로컬 개발 환경 구축
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - 시스템 아키텍처 및 데이터 플로우

### 🔧 개발자 가이드
- **[DEVELOPMENT.md](docs/DEVELOPMENT.md)** - 개발 환경 설정 및 워크플로우
- **[API_GUIDE.md](docs/API_GUIDE.md)** - API 사용법 및 예제
- **[TESTING.md](docs/TESTING.md)** - 테스트 방법 및 예제

### 🚀 운영 가이드
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - 배포 방법 (Docker, 로컬, 클라우드)
- **[CONFIGURATION.md](docs/CONFIGURATION.md)** - 환경별 설정 관리
- **[TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** - 문제 해결 가이드

### 📖 참조 문서
- **[API_REFERENCE.md](docs/API_REFERENCE.md)** - 상세 API 문서
- **[DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)** - 데이터베이스 스키마 문서
- **[CHANGELOG.md](docs/CHANGELOG.md)** - 변경 이력

## 🚀 빠른 시작

### 사전 요구사항
- Node.js 18+ 
- pnpm 8+
- PostgreSQL 14+
- Docker & Docker Compose (선택사항)
- Python 3.x (youtube-dl-exec용)

### 1. 프로젝트 클론 및 의존성 설치
```bash
git clone <repository-url>
cd apps/flin-ai-overmind
pnpm install
```

### 2. 환경변수 설정
```bash
# .env 파일 생성 (프로젝트 루트에)
touch .env
```

필수 환경변수 설정:
```bash
# 기본 설정
NODE_ENV=development
PORT=4000

# 데이터베이스 설정
RAW_DB_HOST=localhost
RAW_DB_PORT=5432
RAW_DB_USERNAME=postgres
RAW_DB_PASSWORD=your_password_here
RAW_DB_DATABASE=youtube_script_downloader

# Flin Auth 설정 (필수)
FLIN_SECRET_KEY=your-super-secret-key-minimum-32-characters-long

# 선택적 설정
OPENAI_API_KEY=your_openai_api_key_here
YOUTUBE_API_KEY=your_youtube_api_key_here
```

### 3. 데이터베이스 설정
```bash
# PostgreSQL 실행
docker run -d --name postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=youtube_script_downloader \
  -p 5432:5432 \
  postgres:14
```

### 4. 애플리케이션 실행
```bash
pnpm start:dev
```

### 5. 첫 번째 API 호출 테스트
```bash
# 기본 엔드포인트 테스트 (인증 불필요)
curl http://localhost:4000/

# 인증 토큰 생성
npm run auth:token

# 인증 테스트 (생성된 토큰을 X-Flin-Auth 헤더에 포함)
curl -H "X-Flin-Auth: generated-token-here" http://localhost:4000/auth/test
```

## 📋 API 엔드포인트

### 인증 시스템
- `GET /auth/info` - 인증 시스템 정보 (Public)
- `GET /auth/test` - 인증 테스트 (인증 필요)
- `GET /` - 기본 엔드포인트 (Public)

**인증 사용법:**
```bash
# 1. 인증 토큰 생성
npm run auth:token

# 2. 생성된 토큰을 사용하여 API 호출
curl -H "X-Flin-Auth: generated-token-here" http://localhost:4000/auth/test

# 또는 인증 정보 확인
curl http://localhost:4000/auth/info
```

### YouTube 스크립트 다운로드
- `GET /youtube-script/download` - 스크립트 다운로드
- `GET /youtube-script/collect-and-save` - 스크립트 수집 및 저장

### 채널 비디오 정보 수집
- `GET /youtube-channel/videos` - 채널 비디오 목록 조회
- `GET /youtube-channel/playlist` - 플레이리스트 비디오 조회

### 비디오 정보 조회
- `GET /youtube-video-info/{videoId}` - 단일 비디오 정보
- `POST /youtube-video-info/batch` - 일괄 비디오 정보 조회

### AI 요약 생성
- `POST /summary-generate` - 스크립트 요약 생성
- `GET /summary-data` - 요약 데이터 조회

## 🐳 Docker 배포

### Docker 이미지 빌드
```bash
pnpm docker:build
```

### Docker Compose 실행
```bash
pnpm docker:compose:up
```

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이센스

이 프로젝트는 MIT 라이센스 하에 배포됩니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 📞 지원

문제가 있거나 질문이 있으시면 [Issues](../../issues)를 통해 문의해 주세요.

---

**다음 단계**: [QUICKSTART.md](docs/QUICKSTART.md)를 참조하여 상세한 개발 환경 구축 가이드를 확인하세요.


---




