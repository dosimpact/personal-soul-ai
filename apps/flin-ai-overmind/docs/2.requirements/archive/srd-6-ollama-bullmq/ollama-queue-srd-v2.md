# Ollama Queue Management System SRD v2
## Software Requirements Document


## 1. 서론 (Introduction)

### 1.1 목적 (Purpose)
본 문서는 Ollama 모델 서버의 부하를 분산시키기 위한 Queue 기반 요청 관리 시스템의 소프트웨어 요구사항을 정의합니다. BullMQ와 Bull Board를 활용하여 비동기 작업 처리 및 모니터링 기능을 제공하는 NestJS 모듈을 개발하는 것이 목표입니다.

### 1.2 범위 (Scope)
- Ollama API 요청을 Queue 시스템을 통해 관리
- Bull Board를 통한 Queue 현황 모니터링
- 요청 결과의 데이터베이스 저장 및 조회
- Redis를 BullMQ와 연동하여 Queue 시스템을 구현


## 2. 전반적인 설명 (Overall Description)

### 2.1 제품 관점 (Product Perspective)
본 시스템은 Ollama 모델 서버의 안정성을 보장하기 위한 중간 계층으로 동작합니다. 사용자의 Ollama API 요청을 Queue에 저장하고, 순차적으로 처리하여 서버 부하를 분산시킵니다.

### 2.2 제품 기능 (Product Functions)
- Ollama API 요청을 Queue에 등록
- Queue 작업 상태 모니터링
- 작업 결과 데이터베이스 저장
- 작업 결과 조회 및 검색
- Bull Board 대시보드를 통한 Queue 현황 시각화

### 2.3 사용자 특성 (User Characteristics)
- 개발자 및 시스템 관리자
- Ollama 모델을 사용하는 애플리케이션
- Queue 시스템 모니터링이 필요한 운영팀

### 2.4 제약사항 (Constraints)
- Redis 서버 연결 필요
- Ollama 서버 엔드포인트 접근 가능해야 함
- 환경 변수를 통한 설정 관리

---

## 3. 시스템 요구사항 (System Requirements)

### 3.1 기능 요구사항 (Functional Requirements)
- **FR-001**: Ollama API 요청을 Queue에 등록할 수 있어야 함
- **FR-002**: Queue 작업 상태를 실시간으로 모니터링할 수 있어야 함
- **FR-003**: 작업 결과를 데이터베이스에 저장할 수 있어야 함
- **FR-004**: 저장된 작업 결과를 조회할 수 있어야 함
- **FR-005**: Bull Board 대시보드에 접근할 수 있어야 함

---

## 4. 사용 사례 시나리오 (Use Case Scenarios)

### 4.1 Ollama 모델 요청 처리 시나리오

#### 사용자 스토리 (User Story)
**As a** 개발자, **I want to** Ollama API 요청을 Queue에 등록하여 서버 부하를 분산시키고, **so that** 안정적인 AI 모델 서비스를 제공할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
**흐름 1**: 사용자가 Ollama API 요청을 시스템에 전송한다.
**흐름 2**: 시스템이 요청을 검증하고 Queue에 등록한다.
**흐름 3**: Queue Worker가 순차적으로 요청을 처리한다.
**흐름 4**: Ollama 서버에 요청을 전송하고 응답을 받는다.
**흐름 5**: 응답 결과를 데이터베이스에 저장한다.
**흐름 6**: 사용자에게 작업 완료 상태를 반환한다.

### 4.2 Queue 현황 모니터링 시나리오

#### 사용자 스토리 (User Story)
**As a** 시스템 관리자, **I want to** Queue 현황을 실시간으로 모니터링하여, **so that** 시스템 성능과 작업 처리 상태를 파악할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
**흐름 1**: 관리자가 Bull Board 대시보드에 접속한다.
**흐름 2**: 시스템이 현재 Queue 상태와 작업 현황을 표시한다.
**흐름 3**: 관리자가 특정 작업의 상세 정보를 조회한다.
**흐름 4**: 시스템이 작업 처리 시간, 성공률, 에러율 등을 제공한다.

### 4.3 작업 결과 조회 시나리오

#### 사용자 스토리 (User Story)
**As a** 사용자, **I want to** 등록한 작업의 결과를 조회하여, **so that** AI 모델의 응답을 확인할 수 있다.

#### 시나리오 흐름 (Scenario Flow)
**흐름 1**: 사용자가 작업 ID를 사용하여 결과 조회 API를 호출한다.
**흐름 2**: 시스템이 데이터베이스에서 해당 작업 결과를 검색한다.
**흐름 3**: 시스템이 작업 상태와 결과를 사용자에게 반환한다.
**흐름 4**: 작업이 완료되지 않은 경우 현재 상태를 제공한다.

---

## 5. 데이터베이스 설계 (Database Schema Design)

### 5.1 데이터베이스 스키마 개요
본 시스템은 PostgreSQL 또는 MySQL을 대상으로 설계되었으며, Ollama Queue 작업의 생명주기를 추적하고 결과를 저장하는 데 최적화되어 있습니다.

### 5.2 테이블 구조 및 상세 설계

#### 5.2.1 generate_requests 테이블
```sql
CREATE TABLE generate_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model VARCHAR(100) NOT NULL,
  prompt TEXT NOT NULL,
  stream BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  error TEXT,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  priority INTEGER DEFAULT 0,
  queue_name VARCHAR(100) DEFAULT 'default',
  metadata JSONB
);
```

#### 5.2.2 queue_jobs 테이블 (BullMQ 작업 추적)
```sql
CREATE TABLE queue_jobs (
  id VARCHAR(255) PRIMARY KEY,
  queue_name VARCHAR(255) NOT NULL,
  data JSONB,
  opts JSONB,
  progress INTEGER DEFAULT 0,
  priority INTEGER DEFAULT 0,
  attempts_made INTEGER DEFAULT 0,
  failed_reason TEXT,
  returnvalue JSONB,
  processed_on BIGINT,
  finished_on BIGINT,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 5.2.3 queue_metrics 테이블 (Queue 성능 모니터링)
```sql
CREATE TABLE queue_metrics (
  id SERIAL PRIMARY KEY,
  queue_name VARCHAR(100) NOT NULL,
  metric_type VARCHAR(50) NOT NULL,
  metric_value NUMERIC(10,2) NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  metadata JSONB
);
```

### 5.3 테이블 관계 및 제약사항
- `generate_requests`와 `queue_jobs` 간의 선택적 관계
- 상태 값 제한 (pending, processing, completed, failed)
- 재시도 횟수 및 우선순위 범위 제한

---

## 6. API 설계 (API Specification)

### 6.1 Queue 작업 등록 API
- **HTTP 메서드**: `POST`
- **엔드포인트**: `/ollama-queue/generate`
- **요청 본문**:
```json
{
  "model": "gpt-oss:20b",
  "prompt": "hello world",
  "stream": false
}
```
- **응답**:
```json
{
  "success": true,
  "jobId": "uuid-string",
  "message": "요청이 성공적으로 큐에 등록되었습니다.",
  "status": "pending"
}
```
- **HTTP 상태 코드**: 201 (Created)

### 6.2 작업 상태 조회 API
- **HTTP 메서드**: `GET`
- **엔드포인트**: `/ollama-queue/status/:jobId`
- **응답**:
```json
{
  "jobId": "uuid-string",
  "status": "completed",
  "result": {
    "response": "Hello! How can I help you today?",
    "model": "gpt-oss:20b"
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "completedAt": "2024-01-01T00:00:05Z"
}
```
- **HTTP 상태 코드**: 200 (OK)

### 6.3 결과 조회 API
- **HTTP 메서드**: `GET`
- **엔드포인트**: `/results/:jobId`
- **응답**: 작업 상태 조회 API와 동일
- **HTTP 상태 코드**: 200 (OK)

### 6.4 Bull Board 대시보드
- **HTTP 메서드**: `GET`
- **엔드포인트**: `/admin/queues`
- **설명**: Queue 현황을 시각적으로 모니터링할 수 있는 웹 인터페이스

---

## 7. Nest.js 아키텍처 설계 (Nest.js Architecture Design)

### 7.1 주요 모듈 (Core Modules)

#### 7.1.1 Ollama Queue Module
- **역할**: Ollama API 요청을 Queue에 등록하고 관리
- **의존성**: BullMQ, Redis, Ollama Service
- **주요 기능**: Queue 작업 등록, 상태 관리, Worker 처리

#### 7.1.2 Queue Dashboard Module
- **역할**: Bull Board를 통한 Queue 현황 모니터링
- **의존성**: Bull Board, Express Adapter
- **주요 기능**: Queue 현황 시각화, 작업 상세 정보 표시

#### 7.1.3 Result Management Module
- **역할**: 작업 결과의 데이터베이스 저장 및 조회
- **의존성**: TypeORM, Database Module
- **주요 기능**: 결과 저장, 조회, 검색, 통계

### 7.2 컨트롤러 (Controllers)

#### 7.2.1 Ollama Queue Controller
```typescript
@Controller('ollama-queue')
export class OllamaQueueController {
  @Post('generate')
  async enqueueGenerateRequest(@Body() request: GenerateRequestDto): Promise<QueueResponseDto>
  
  @Get('status/:jobId')
  async getJobStatus(@Param('jobId') jobId: string): Promise<JobStatusDto>
}
```

#### 7.2.2 Result Management Controller
```typescript
@Controller('results')
export class ResultManagementController {
  @Get(':jobId')
  async getResult(@Param('jobId') jobId: string): Promise<GenerateResultDto>
  
  @Get()
  async getAllResults(@Query() query: ResultQueryDto): Promise<GenerateResultDto[]>
}
```

### 7.3 서비스 (Services)

#### 7.3.1 Ollama Queue Service
- **역할**: Queue 작업 등록 및 관리
- **주요 메서드**:
  - `enqueueGenerateRequest()`: 생성 요청을 Queue에 등록
  - `processGenerateRequest()`: Queue에서 요청을 가져와 처리
  - `getJobStatus()`: 작업 상태 조회

#### 7.3.2 Ollama Service
- **역할**: Ollama 서버와의 직접 통신
- **주요 메서드**:
  - `generateText()`: 텍스트 생성 요청 전송
  - `validateModel()`: 모델 유효성 검증

#### 7.3.3 Result Storage Service
- **역할**: 작업 결과의 데이터베이스 저장 및 조회
- **주요 메서드**:
  - `saveResult()`: 결과 저장
  - `getResult()`: 결과 조회
  - `getAllResults()`: 모든 결과 조회

---

## 8. 환경 설정 및 배포

### 8.1 환경 변수 설정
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

### 8.2 기술 스택
- **Backend**: NestJS
- **Queue**: BullMQ + Redis
- **Dashboard**: Bull Board
- **Database**: TypeORM + PostgreSQL/MySQL
- **API**: RESTful API

### 8.3 패키지 의존성
```json
{
  "@nestjs/bull": "^10.0.0",
  "bullmq": "^4.0.0",
  "@bull-board/api": "^5.0.0",
  "@bull-board/express": "^5.0.0",
  "redis": "^4.0.0",
  "typeorm": "^0.3.0"
}
```

---

## 9. 테스트 및 모니터링

### 9.1 테스트 전략
- **단위 테스트**: 서비스 로직, Queue 작업 처리, 데이터베이스 CRUD
- **통합 테스트**: API 엔드포인트, Queue 시스템, Ollama 서버 연동
- **부하 테스트**: 대량 요청 처리, Queue 성능, 시스템 안정성

### 9.2 모니터링 및 로깅
- Queue 길이 및 처리 시간 모니터링
- 작업 성공률 및 에러율 추적
- 시스템 리소스 사용량 모니터링
- Bull Board를 통한 실시간 Queue 현황 확인

---

## 10. 보안 및 운영

### 10.1 보안 고려사항
- Bull Board 접근 제어 (인증/인가)
- API 요청 제한 (Rate Limiting)
- 민감한 데이터 로깅 제한

### 10.2 운영 고려사항
- Queue 백로그 모니터링
- Worker 프로세스 관리
- Redis 연결 풀 관리
- 에러 복구 및 재시도 정책
- 데이터 보존 및 아카이빙 전략

---

## 11. 작업 지침 (Implementation Guidelines)

### 11.1 개발 환경 설정
- **패키지 매니저**: `pnpm` 사용 (npm, yarn 사용 금지)
- **모듈 격리**: 반드시 새로운 모듈로 생성하여 기존 모듈과 완전히 격리된 환경 구성
- **의존성 관리**: 기존 프로젝트의 의존성과 충돌하지 않도록 독립적인 패키지 관리

### 11.2 모듈 격리 원칙
- **독립적인 디렉토리 구조**: `src/ollama-queue-system/` 하위에 모든 관련 파일 배치
- **자체 모듈 정의**: `OllamaQueueSystemModule`로 독립적인 모듈 구성
- **의존성 격리**: 기존 모듈의 서비스나 엔티티를 직접 참조하지 않음
- **설정 파일 분리**: 환경 변수, 데이터베이스 설정 등을 독립적으로 관리

### 11.3 설치 및 실행 명령어
```bash
# 패키지 설치
pnpm install

# 개발 서버 실행
pnpm run start:dev

# 빌드
pnpm run build

# 테스트 실행
pnpm run test

# E2E 테스트
pnpm run test:e2e
```

---

## 12. 구현 TODO 체크리스트

### 12.1 프로젝트 초기 설정
- [ ] NestJS 프로젝트 생성 및 기본 구조 설정
- [ ] 필요한 패키지 설치 (`@nestjs/bull`, `bullmq`, `@bull-board/api`, `@bull-board/express`, `redis`, `typeorm`)
- [ ] 환경 변수 설정 파일 (`.env`) 생성
- [ ] Docker Compose 설정 (Redis, PostgreSQL/MySQL)
- [ ] TypeScript 설정 및 ESLint/Prettier 설정
- [ ] **모듈 격리**: `src/ollama-queue-system/` 디렉토리 생성
- [ ] **독립 모듈**: `OllamaQueueSystemModule` 생성

### 12.2 데이터베이스 설정
- [ ] 데이터베이스 연결 설정 (`ollama-queue-system/database/database.module.ts`)
- [ ] 엔티티 생성 (`ollama-queue-system/entities/` 디렉토리 하위)
  - [ ] `generate-request.entity.ts`
  - [ ] `queue-job.entity.ts`
  - [ ] `queue-metric.entity.ts`
  - [ ] `model-usage-stat.entity.ts`
- [ ] 마이그레이션 파일 생성 및 실행
- [ ] 인덱스 생성 및 최적화
- [ ] 데이터베이스 연결 테스트

### 12.3 Redis 및 Queue 설정
- [ ] Redis 연결 설정 및 테스트
- [ ] BullMQ Queue 설정 (`ollama-queue-system/queue/ollama-queue.module.ts`)
- [ ] Queue Worker 설정 및 처리 로직 구현
- [ ] Queue 이벤트 리스너 설정 (completed, failed, progress)
- [ ] Queue 재시도 로직 및 에러 처리 구현

### 12.4 Ollama 서비스 구현
- [ ] Ollama API 클라이언트 구현 (`ollama-queue-system/services/ollama.service.ts`)
- [ ] 모델 유효성 검증 로직 구현
- [ ] HTTP 요청/응답 처리 및 타임아웃 설정
- [ ] 에러 처리 및 재시도 로직
- [ ] Ollama 서비스 단위 테스트 작성

### 12.5 Queue 관리 서비스 구현
- [ ] Queue 작업 등록 서비스 (`ollama-queue-system/services/ollama-queue.service.ts`)
- [ ] 작업 상태 관리 및 업데이트 로직
- [ ] 우선순위 기반 Queue 처리 로직
- [ ] 작업 진행률 추적 및 업데이트
- [ ] Queue 서비스 단위 테스트 작성

### 12.6 결과 저장 서비스 구현
- [ ] 작업 결과 저장 서비스 (`ollama-queue-system/services/result-storage.service.ts`)
- [ ] 데이터베이스 CRUD 작업 구현
- [ ] 결과 검색 및 필터링 로직
- [ ] 통계 데이터 수집 및 저장
- [ ] 결과 저장 서비스 단위 테스트 작성

### 12.7 컨트롤러 구현
- [ ] Ollama Queue 컨트롤러 (`ollama-queue-system/controllers/ollama-queue.controller.ts`)
- [ ] 결과 관리 컨트롤러 (`ollama-queue-system/controllers/result-management.controller.ts`)
- [ ] API 엔드포인트 구현 및 DTO 정의
- [ ] 요청 검증 및 에러 처리
- [ ] 컨트롤러 단위 테스트 작성

### 12.8 Bull Board 대시보드 설정
- [ ] Bull Board 설정 (`ollama-queue-system/dashboard/queue-dashboard.module.ts`)
- [ ] Express Adapter 설정 및 라우터 연결
- [ ] Queue 가시성 설정 및 접근 제어
- [ ] 대시보드 커스터마이징 (테마, 로고 등)
- [ ] 대시보드 접근 테스트

### 12.9 모듈 통합 및 설정
- [ ] **메인 모듈**: `OllamaQueueSystemModule`에 모든 서브모듈 통합
- [ ] **의존성 격리**: 기존 모듈과의 순환 의존성 방지
- [ ] 모듈 간 통신 및 이벤트 처리 설정
- [ ] 전체 모듈 통합 테스트

### 12.10 API 테스트 및 검증
- [ ] Postman 컬렉션 생성 및 API 테스트
- [ ] Queue 작업 등록 API 테스트
- [ ] 작업 상태 조회 API 테스트
- [ ] 결과 조회 API 테스트
- [ ] Bull Board 대시보드 접근 테스트

### 12.11 성능 최적화
- [ ] Queue 동시성 설정 최적화
- [ ] 데이터베이스 쿼리 최적화 및 인덱스 튜닝
- [ ] Redis 연결 풀 최적화
- [ ] 메모리 사용량 최적화
- [ ] 응답 시간 측정 및 개선

### 12.12 에러 처리 및 로깅
- [ ] 전역 에러 핸들러 구현
- [ ] 구조화된 로깅 시스템 구현
- [ ] 에러 메트릭 수집 및 모니터링
- [ ] 사용자 친화적 에러 메시지 정의
- [ ] 에러 복구 및 재시도 정책 구현

### 12.13 보안 및 인증
- [ ] Bull Board 접근 제어 구현
- [ ] API Rate Limiting 구현
- [ ] 입력 데이터 검증 및 Sanitization
- [ ] 민감한 데이터 마스킹
- [ ] 보안 테스트 및 취약점 점검

### 12.14 모니터링 및 알림
- [ ] Queue 성능 메트릭 수집
- [ ] 시스템 리소스 모니터링
- [ ] 알림 시스템 구현 (Slack, Email 등)
- [ ] 대시보드 및 리포트 생성
- [ ] 모니터링 시스템 테스트

### 12.15 배포 및 운영
- [ ] Docker 이미지 빌드 및 최적화
- [ ] 환경별 설정 파일 분리 (dev, staging, prod)
- [ ] CI/CD 파이프라인 설정
- [ ] 배포 스크립트 작성
- [ ] 운영 환경 배포 및 테스트

### 12.16 문서화
- [ ] API 문서 작성 (Swagger/OpenAPI)
- [ ] 사용자 매뉴얼 작성
- [ ] 운영 가이드 작성
- [ ] 트러블슈팅 가이드 작성
- [ ] 코드 주석 및 README 업데이트

### 12.17 최종 테스트 및 검증
- [ ] 전체 시스템 통합 테스트
- [ ] 부하 테스트 및 성능 검증
- [ ] 보안 테스트 및 취약점 점검
- [ ] 사용자 수용 테스트 (UAT)
- [ ] 프로덕션 환경 준비 완료
