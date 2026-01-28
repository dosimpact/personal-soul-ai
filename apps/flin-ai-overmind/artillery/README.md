# Artillery 부하 테스트 가이드

## 📋 개요

다양한 API 엔드포인트의 성능을 테스트하기 위한 Artillery 설정입니다.

- `/youtube-video-info/:videoId` API (기본 테스트)
- `/api/v2/summary-data/video/search` API (비디오 검색 스트레스 테스트)

## 🚀 빠른 시작

### 1. 환경변수 설정

```bash
# Stage URL 설정 (테스트 대상 서버)
export STAGE_URL="http://your-stage-server.com"

# 인증 토큰 설정 (선택사항 - 자동 생성 가능)
export FLIN_AUTH_TOKEN="your-auth-token-here"
```

또는 `.env.local` 파일에 설정:
```bash
STAGE_URL=http://your-stage-server.com
FLIN_SECRET_KEY=your-secret-key-here
```

### 2. 인증 토큰 생성 (선택사항)

```bash
# 인증 토큰 자동 생성
pnpm auth:token

# 생성된 토큰을 환경변수로 설정
export FLIN_AUTH_TOKEN="생성된-토큰"
```

### 3. 테스트 실행

#### 기본 테스트 (권장)
```bash
# 방법 1: 스크립트 사용 (artillery 디렉토리에서 실행)
cd artillery
./run-artillery-test.sh

# 방법 2: 직접 실행 (artillery 디렉토리에서 실행)
cd artillery
STAGE_URL="http://your-server.com" FLIN_AUTH_TOKEN="your-token" pnpm exec artillery run artillery-test.yml

# 방법 3: 프로젝트 루트에서 실행
STAGE_URL="http://your-server.com" FLIN_AUTH_TOKEN="your-token" pnpm exec artillery run artillery/artillery-test.yml
```

#### 점진적 부하 증가 테스트
```bash
# 서버의 최대 처리량 한계를 찾는 테스트
cd artillery
./run-artillery-test.sh ramp
# 또는
pnpm exec artillery run artillery/artillery-test-ramp.yml
```

#### 동시 요청 폭주 테스트
```bash
# 연결 풀 경쟁 및 502 에러 발생 확인 테스트
cd artillery
./run-artillery-test.sh burst
# 또는
pnpm exec artillery run artillery/artillery-test-burst.yml
```

#### 비디오 검색 API 스트레스 테스트 (`artillery-test-video-search.yml`)
```bash
# POST /api/v2/summary-data/video/search API 테스트
# 10명의 사용자가 동시 접속하는 시나리오 포함
cd artillery
STAGE_URL="https://api-stage.flin-ai.com" FLIN_AUTH_TOKEN="your-token" pnpm exec artillery run artillery-test-video-search.yml

# 리포트 생성 (JSON)
pnpm exec artillery run artillery-test-video-search.yml --output reports/video-search-stress-test.json

# 리포트를 HTML로 변환
pnpm exec artillery report reports/video-search-stress-test.json --output reports/video-search-stress-test.html
```

## 📊 테스트 시나리오 상세

### 시나리오 1: 기본 부하 테스트 (`artillery-test.yml`)

**목적**: 일반적인 사용 패턴을 시뮬레이션한 부하 테스트

**테스트 단계**:
1. **Warm up** (10초): 초당 1개 요청
2. **Ramp up** (30초): 초당 5개 → 20개로 점진적 증가
3. **Sustained load** (60초): 초당 20개 요청 유지
4. **Ramp down** (30초): 초당 20개 → 5개로 감소

**총 테스트 시간**: 약 2분 10초  
**예상 총 요청 수**: 약 1,500-2,000개

**예상 처리량**:
- 이론적: 초당 1,000-3,000건 (DB 연결 풀 30개 기준)
- 실제: 초당 10-50건 (동시 요청 폭주 시)

### 시나리오 2: 점진적 부하 증가 테스트 (`artillery-test-ramp.yml`)

**목적**: 서버의 최대 처리량 한계를 찾기 위한 점진적 부하 증가

**테스트 단계**:
1. **Gradual Ramp Up** (120초): 초당 1개 → 50개까지 천천히 증가
2. **Sustained Peak Load** (60초): 초당 50개 요청 유지

**총 테스트 시간**: 약 3분  
**예상 총 요청 수**: 약 2,000-3,000개

**측정 지표**:
- 에러율이 급격히 증가하는 지점 (서버 한계점)
- 최대 안정적 처리량
- 응답 시간 변화 추이

### 시나리오 3: 동시 요청 폭주 테스트 (`artillery-test-burst.yml`)

**목적**: 동시에 많은 요청이 들어올 때 연결 풀 경쟁 및 502 에러 발생 확인

**테스트 단계**:
1. **Warm up** (10초): 초당 1개 요청
2. **Burst Load** (30초): 초당 30개 요청 (DB 연결 풀 초과)
3. **Recovery** (30초): 초당 5개 요청으로 회복

**총 테스트 시간**: 약 1분 10초  
**예상 총 요청 수**: 약 1,000개

**예상 결과**:
- DB 연결 풀 고갈로 인한 대기 시간 증가
- 일부 요청에서 502 에러 발생 가능
- 실제 처리량: 초당 2-10건 (연결 풀 경쟁 시)

**⚠️ 주의사항**: 이 테스트는 서버에 매우 높은 부하를 줍니다. 프로덕션 환경에서는 절대 사용하지 마세요.

### 시나리오 4: 비디오 검색 API 스트레스 테스트 (`artillery-test-video-search.yml`)

**목적**: POST `/api/v2/summary-data/video/search` API의 성능 및 동시 사용자 처리 능력 측정

**테스트 단계**:
1. **Warm up** (10초): 초당 1개 요청
2. **10 Concurrent Users** (60초): 초당 10개 요청 (10명의 사용자가 동시 접속)
3. **Stress Test - Ramp Up** (120초): 초당 10개 → 20개로 점진적 증가
4. **Stress Test - Sustained Load** (60초): 초당 20개 요청 유지
5. **Recovery** (30초): 초당 20개 → 5개로 감소

**총 테스트 시간**: 약 4분 40초  
**예상 총 요청 수**: 약 3,500-4,000개

**예상 처리량**:
- 이론적: 초당 10-50건 (DB 조회 및 처리 시간 고려)
- 실제: 초당 5-20건 (동시 요청 폭주 시)

**측정 지표**:
- 10명의 동시 사용자 처리 능력
- 응답 시간 (평균, p95, p99)
- 성공률 및 에러율
- 초당 처리량 (RPS)
- 서버의 최대 처리 한계

**요청 형식**:
```json
{
  "videoIds": [
    "XdiNP6ziunA",
    "mc_cp6Oovd0",
    "p-MDqOLp3IE",
    ...
  ],
  "promptTypes": ["summaryOneline"]
}
```

## 📈 결과 분석

테스트 완료 후 다음 메트릭을 확인할 수 있습니다:

### 주요 지표

- **Request Rate**: 초당 요청 수 (RPS)
- **Response Time**: 응답 시간
  - 평균 (mean)
  - 중간값 (median)
  - 95백분위수 (p95)
  - 99백분위수 (p99)
- **Success Rate**: 성공률 (%)
- **Error Rate**: 에러율 (%)
- **Throughput**: 처리량 (초당 처리된 요청 수)

### 리포트 생성

Artillery는 상세한 테스트 리포트를 생성할 수 있습니다:

#### JSON 리포트 생성
```bash
# 테스트 실행과 동시에 JSON 리포트 생성
pnpm exec artillery run artillery-test-video-search.yml --output reports/video-search-stress-test.json
```

#### HTML 리포트 생성
```bash
# JSON 리포트를 HTML로 변환
pnpm exec artillery report reports/video-search-stress-test.json --output reports/video-search-stress-test.html

# 브라우저에서 리포트 열기
open reports/video-search-stress-test.html
```

#### 리포트 내용
- 요청 통계 (총 요청 수, 성공/실패 수)
- 응답 시간 분포 (평균, 중간값, p95, p99)
- 초당 요청 수 (RPS) 그래프
- 에러율 및 에러 타입 분석
- Phase별 성능 비교
- 동시 사용자 처리 능력 분석

### 에러 분석

- **502 Bad Gateway**: DB 연결 풀 고갈 또는 타임아웃
- **503 Service Unavailable**: 서버 과부하
- **500 Internal Server Error**: 서버 내부 오류

### 성능 기준 (참고)

현재 설정 기준 예상 처리량:

| 시나리오 | 이론적 처리량 | 실제 처리량 (관찰) |
|---------|-------------|------------------|
| DB 조회 (단일 요청) | 초당 3,000-6,000건 | 초당 약 2건 (병렬 15개 기준) |
| DB 조회 (정상 부하) | 초당 4,000-15,000건 | 초당 약 1,000-3,000건 (추정) |
| 새로운 비디오 수집 | 초당 6-15건 | 초당 약 2-5건 (실제) |

## ⚙️ 설정 커스터마이징

### 테스트 파일 수정

`artillery/artillery-test.yml` 파일을 수정하여 테스트 설정을 변경할 수 있습니다:

```yaml
phases:
  - duration: 60        # 단계 지속 시간 (초)
    arrivalRate: 20     # 초당 요청 수
    rampTo: 50         # 목표 초당 요청 수 (점진적 증가)
```

### 커스텀 프로세서 사용

`artillery/artillery-processor.js` 파일에 커스텀 함수를 추가하여:
- 동적 비디오 ID 생성
- 응답 검증 커스텀 로직
- 요청 전처리

예시는 `artillery/artillery-processor.js` 파일의 주석을 참고하세요.

## 🔍 문제 해결

### 인증 오류 (401)
- `FLIN_AUTH_TOKEN` 환경변수가 올바르게 설정되었는지 확인
- `pnpm auth:token` 명령어로 토큰 재생성

### 연결 오류 (502, 503)
- `STAGE_URL`이 올바른지 확인
- 서버가 실행 중인지 확인
- 네트워크 연결 상태 확인
- DB 연결 풀 설정 확인 (현재 max: 30)

### 타임아웃 오류
- 서버 응답 시간이 너무 긴 경우
- `artillery/artillery-test.yml`의 `arrivalRate`를 낮춰서 테스트
- DB 쿼리 성능 확인

### 테스트가 너무 느림
- `duration` 시간을 줄이기
- `arrivalRate`를 높이기 (단, 서버 부하 고려)
- DB에 있는 비디오 ID 사용 (`skipRawVideoInfoWhenCollected=true`)

## 📝 참고사항

- 테스트는 실제 서버에 부하를 주므로 프로덕션 환경에서는 주의해서 사용하세요
- 테스트 전에 서버 모니터링을 설정하는 것을 권장합니다
- DB 연결 풀 설정 (현재 max: 30)에 따라 처리량이 제한될 수 있습니다
- 동시 요청이 많을수록 연결 풀 경쟁으로 인해 실제 처리량이 낮아질 수 있습니다

## 📚 추가 리소스

- [Artillery 공식 문서](https://www.artillery.io/docs)
- [Artillery GitHub](https://github.com/artilleryio/artillery)
