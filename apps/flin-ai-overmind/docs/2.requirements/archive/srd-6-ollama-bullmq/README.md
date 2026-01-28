# Ollama Queue Management System

## 프로젝트 개요

Ollama 모델 서버의 부하를 분산시키기 위한 Queue 기반 요청 관리 시스템입니다. BullMQ와 Bull Board를 활용하여 비동기 작업 처리 및 모니터링 기능을 제공하는 NestJS 모듈입니다.

## 주요 기능

- 🚀 **Queue 기반 요청 처리**: Ollama API 요청을 Queue에 등록하여 서버 부하 분산
- 📊 **실시간 모니터링**: Bull Board를 통한 Queue 현황 시각화
- 💾 **결과 저장**: 작업 결과를 데이터베이스에 저장 및 조회
- ⚡ **비동기 처리**: Redis 기반의 고성능 Queue 시스템
- 🔄 **재시도 로직**: 실패한 작업에 대한 자동 재시도 지원

## 기술 스택

- **Backend**: NestJS
- **Queue**: BullMQ + Redis
- **Dashboard**: Bull Board
- **Database**: TypeORM + PostgreSQL/MySQL
- **API**: RESTful API

## 시스템 아키텍처

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client App    │───▶│  NestJS API     │───▶│  Redis Queue    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                       │
                                ▼                       ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │  Bull Board     │    │  Ollama Server  │
                       │  Dashboard      │    │  (External)     │
                       └─────────────────┘    └─────────────────┘
```

## API 엔드포인트

### 1. Queue 작업 등록
- **POST** `/ollama-queue/generate`
- Ollama API 요청을 Queue에 등록

### 2. 작업 상태 조회
- **GET** `/ollama-queue/status/:jobId`
- 특정 작업의 상태 및 결과 조회

### 3. 결과 조회
- **GET** `/results/:jobId`
- 저장된 작업 결과 조회

### 4. Bull Board 대시보드
- **GET** `/admin/queues`
- Queue 현황 모니터링 웹 인터페이스

## 환경 설정

### 필수 환경 변수
```env
# Redis 설정
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Ollama 서버 설정
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_API_TIMEOUT=30000

# Queue 설정
QUEUE_CONCURRENCY=5
QUEUE_MAX_ATTEMPTS=3
```

## 설치 및 실행

### 1. 의존성 설치
```bash
pnpm install
```

### 2. 환경 변수 설정
```bash
cp .env.example .env
# .env 파일 편집
```

### 3. Redis 서버 실행
```bash
docker run -d -p 6379:6379 redis:alpine
```

### 4. 애플리케이션 실행
```bash
pnpm run start:dev
```

## 사용 예시

### Queue에 작업 등록
```bash
curl -X POST http://localhost:3000/ollama-queue/generate \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-oss:20b",
    "prompt": "hello world",
    "stream": false
  }'
```

### 작업 상태 조회
```bash
curl http://localhost:3000/ollama-queue/status/{jobId}
```

### Bull Board 대시보드 접근
브라우저에서 `http://localhost:3000/admin/queues` 접속

## 개발 가이드

### 모듈 구조
```
src/
├── ollama-queue/
│   ├── controllers/
│   ├── services/
│   ├── entities/
│   ├── dto/
│   └── ollama-queue.module.ts
├── queue-dashboard/
│   ├── queue-dashboard.module.ts
│   └── bull-board.config.ts
└── result-management/
    ├── controllers/
    ├── services/
    ├── entities/
    └── result-management.module.ts
```

### 테스트 실행
```bash
# 단위 테스트
pnpm run test

# E2E 테스트
pnpm run test:e2e

# 테스트 커버리지
pnpm run test:cov
```

## 모니터링 및 운영

### Queue 모니터링
- Bull Board를 통한 실시간 Queue 현황 확인
- 작업 처리 시간 및 성공률 추적
- 에러 발생 시 알림 설정

### 성능 최적화
- Queue 동시성 설정 조정
- Redis 연결 풀 최적화
- Worker 프로세스 수 조정

## 문제 해결

### 일반적인 문제들
1. **Redis 연결 실패**: Redis 서버 상태 및 네트워크 설정 확인
2. **Ollama 서버 연결 실패**: Ollama 서버 URL 및 포트 확인
3. **Queue 백로그**: Worker 프로세스 수 증가 또는 동시성 조정

### 로그 확인
```bash
# 애플리케이션 로그
pnpm run start:dev

# Redis 로그
docker logs redis-container
```

## 기여하기

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 연락처

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해 주세요.
