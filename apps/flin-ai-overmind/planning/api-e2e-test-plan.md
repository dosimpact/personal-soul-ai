# API Level E2E 테스트 계획

## 개요
Personal Soul Postman 컬렉션을 기반으로 한 API Level E2E 테스트 계획입니다.
각 모듈별로 체계적인 테스트를 진행하여 시스템의 안정성을 검증합니다.

## 테스트 환경 설정

### 1. 환경 변수 설정
- [ ] local_url: http://localhost:4000
- [ ] prod_url: http://dosimpact-2.iptime.org:3001
- [ ] 테스트용 YouTube 비디오 ID 준비 (jAzm819dQBs, gStqsTlBj1E, A_JaZeuwwXQ, zkN3-D9lX2w)
- [ ] 테스트용 YouTube 채널 URL 준비 (@woowatech)
- [ ] 테스트용 플레이리스트 URL 준비

### 2. 사전 조건 확인
- [ ] 애플리케이션 서버 실행 상태 확인
- [ ] 데이터베이스 연결 상태 확인
- [ ] 외부 API 키 설정 확인 (Notion API 등)
- [ ] 네트워크 연결 상태 확인

## 모듈별 테스트 체크리스트

### A. YouTube Info/Script Downloader 모듈

#### A-1. YouTube Channel API 테스트
**목적**: YouTube 채널에서 비디오 목록을 가져오는 기능 검증

**로컬 환경 테스트**:
- [ ] GET /youtube-channel/playlist - 플레이리스트에서 비디오 목록 조회
  - [ ] 정상 케이스: 유효한 플레이리스트 URL로 요청
  - [ ] 응답 상태 코드: 200
  - [ ] 응답 데이터 구조 검증
  - [ ] 비디오 목록 개수 확인

- [ ] GET /youtube-channel/videos - 채널에서 비디오 목록 조회
  - [ ] 정상 케이스: 유효한 채널 URL로 요청
  - [ ] includeUploadDate=true 파라미터 테스트
  - [ ] 응답 상태 코드: 200
  - [ ] 응답 데이터 구조 검증

**프로덕션 환경 테스트**:
- [ ] GET /youtube-channel/playlist - 프로덕션 환경에서 플레이리스트 조회
- [ ] GET /youtube-channel/videos - 프로덕션 환경에서 채널 비디오 조회
- [ ] 로컬과 프로덕션 응답 일치성 검증

#### A-2. YouTube Video Info API 테스트
**목적**: 개별 비디오 정보 조회 기능 검증

**로컬 환경 테스트**:
- [ ] GET /youtube-video-info/{videoId} - 단일 비디오 정보 조회
  - [ ] 정상 케이스: 유효한 비디오 ID로 요청
  - [ ] includeUploadDate 파라미터 테스트
  - [ ] 응답 상태 코드: 200
  - [ ] 비디오 메타데이터 검증 (제목, 설명, 업로드 날짜 등)

- [ ] POST /youtube-video-info/batch - 다중 비디오 정보 조회
  - [ ] 정상 케이스: 여러 비디오 ID 배열로 요청
  - [ ] 요청 본문 JSON 구조 검증
  - [ ] 응답 상태 코드: 200
  - [ ] 모든 요청된 비디오 정보 포함 확인

**프로덕션 환경 테스트**:
- [ ] 단일/다중 비디오 정보 조회 프로덕션 환경 테스트
- [ ] 로컬과 프로덕션 응답 일치성 검증

#### A-3. YouTube Script API 테스트
**목적**: YouTube 스크립트 다운로드 및 저장 기능 검증

**로컬 환경 테스트**:
- [ ] GET /youtube-script/download - 스크립트 다운로드
  - [ ] 정상 케이스: 유효한 YouTube URL로 요청
  - [ ] 다양한 비디오 ID로 테스트
  - [ ] 응답 상태 코드: 200
  - [ ] 스크립트 내용 검증 (텍스트 길이, 언어 등)

- [ ] GET /youtube-script/collect-and-save - 스크립트 수집 및 저장
  - [ ] 정상 케이스: 비디오 ID로 스크립트 수집 및 DB 저장
  - [ ] 응답 상태 코드: 200
  - [ ] 데이터베이스 저장 확인

**프로덕션 환경 테스트**:
- [ ] 스크립트 다운로드 프로덕션 환경 테스트
- [ ] 스크립트 수집 및 저장 프로덕션 환경 테스트
- [ ] 로컬과 프로덕션 응답 일치성 검증

### B. YouTube Summarizer 모듈

#### B-1. AI Service Status API 테스트
**목적**: AI 서비스 상태 확인 기능 검증

- [ ] GET /ai-service/status - AI 서비스 상태 조회
  - [ ] 응답 상태 코드: 200
  - [ ] 서비스 상태 정보 검증
  - [ ] API 키 설정 상태 확인

#### B-2. Summary Generate API 테스트
**목적**: YouTube 비디오 요약 생성 기능 검증

**기본 요약 생성 테스트**:
- [ ] POST /summary-generate - 기본 요약 생성
  - [ ] 정상 케이스: video_id, action, promptVersionCode 포함
  - [ ] 모든 action 타입 테스트 (clone, summary3line, summaryGeneral, summaryArticle)
  - [ ] 응답 상태 코드: 200
  - [ ] 요약 결과 검증

**개별 요약 타입 테스트**:
- [ ] summary3line 요약 생성 테스트
  - [ ] 3줄 요약 형식 검증
  - [ ] 한국어 요약 확인

- [ ] summaryGeneral 요약 생성 테스트
  - [ ] 일반 요약 형식 검증
  - [ ] 요약 길이 및 품질 확인

- [ ] summaryArticle 요약 생성 테스트
  - [ ] 기사형 요약 형식 검증
  - [ ] 구조화된 내용 확인

**프로덕션 환경 테스트**:
- [ ] 로컬과 프로덕션 환경에서 동일한 요약 결과 생성 확인
- [ ] 응답 시간 비교

#### B-3. Summary Data API 테스트
**목적**: 저장된 요약 데이터 조회 기능 검증

- [ ] GET /summary-data/video/{videoId} - 비디오별 요약 데이터 조회
  - [ ] 정상 케이스: 유효한 비디오 ID로 요청
  - [ ] 응답 상태 코드: 200
  - [ ] 저장된 요약 데이터 구조 검증
  - [ ] 요약 타입별 데이터 포함 확인

### C. Publisher 모듈

#### C-1. Notion Publisher API 테스트
**목적**: Notion 페이지 생성 및 요약 발행 기능 검증

**기본 페이지 생성 테스트**:
- [ ] POST /notion-publisher/create-page - 기본 페이지 생성
  - [ ] 정상 케이스: notionApiKey, databaseId, title, content 포함
  - [ ] 응답 상태 코드: 200
  - [ ] Notion 페이지 생성 확인

**데이터베이스 목록 조회 테스트**:
- [ ] GET /notion-publisher/get-database-list - 데이터베이스 목록 조회
  - [ ] 정상 케이스: notionApiKey로 요청
  - [ ] 응답 상태 코드: 200
  - [ ] 데이터베이스 목록 구조 검증

**요약 발행 테스트**:
- [ ] POST /content-publisher/publish-summary - 요약 발행
  - [ ] 정상 케이스: videoId, promptVersionCode, icon, tags 포함
  - [ ] 모든 요약 타입 발행 테스트
  - [ ] 응답 상태 코드: 200
  - [ ] Notion 페이지 생성 확인

**부분 요약 발행 테스트**:
- [ ] POST /content-publisher/publish-summary - 특정 요약 타입만 발행
  - [ ] summaryTypes 파라미터로 특정 요약만 발행
  - [ ] 응답 상태 코드: 200
  - [ ] 선택된 요약만 포함된 페이지 생성 확인

### D. N8N Webhook 테스트

#### D-1. Webhook API 테스트
**목적**: N8N 웹훅을 통한 배치 처리 기능 검증

- [ ] POST /webhook/action_youtube_summary - 배치 요약 처리
  - [ ] 정상 케이스: 비디오 ID 배열로 요청
  - [ ] 대량 비디오 처리 테스트 (20개 비디오)
  - [ ] 응답 상태 코드: 200
  - [ ] 배치 처리 결과 검증

## 에러 케이스 테스트

### E-1. 잘못된 입력값 테스트
- [ ] 존재하지 않는 YouTube 비디오 ID로 요청
- [ ] 잘못된 YouTube URL 형식으로 요청
- [ ] 잘못된 채널 URL로 요청
- [ ] 빈 요청 본문으로 요청
- [ ] 잘못된 JSON 형식으로 요청

### E-2. 인증 및 권한 테스트
- [ ] 잘못된 Notion API 키로 요청
- [ ] 만료된 API 키로 요청
- [ ] 권한이 없는 데이터베이스 ID로 요청

### E-3. 네트워크 및 서버 에러 테스트
- [ ] 서버 다운 상태에서 요청
- [ ] 네트워크 타임아웃 상황 시뮬레이션
- [ ] 데이터베이스 연결 실패 상황 테스트

## 성능 테스트

### P-1. 응답 시간 테스트
- [ ] 단일 비디오 정보 조회 응답 시간 측정
- [ ] 다중 비디오 정보 조회 응답 시간 측정
- [ ] 요약 생성 응답 시간 측정
- [ ] 스크립트 다운로드 응답 시간 측정

### P-2. 동시 요청 테스트
- [ ] 동시에 여러 비디오 정보 조회 요청
- [ ] 동시에 여러 요약 생성 요청
- [ ] 동시에 여러 스크립트 다운로드 요청

### P-3. 대용량 데이터 테스트
- [ ] 긴 스크립트가 있는 비디오 처리
- [ ] 많은 수의 비디오 ID 배열 처리
- [ ] 대용량 요약 데이터 처리

## 데이터 검증 테스트

### V-1. 응답 데이터 구조 검증
- [ ] 모든 API 응답의 JSON 스키마 검증
- [ ] 필수 필드 존재 확인
- [ ] 데이터 타입 검증
- [ ] 날짜 형식 검증

### V-2. 데이터 일관성 검증
- [ ] 동일한 비디오 ID로 여러 번 요청 시 일관된 결과 확인
- [ ] 로컬과 프로덕션 환경에서 동일한 결과 확인
- [ ] 요약 생성과 저장된 데이터 일치성 확인

### V-3. 데이터 무결성 검증
- [ ] 저장된 스크립트 데이터의 텍스트 무결성 확인
- [ ] 요약 데이터의 원본 스크립트와의 일치성 확인
- [ ] Notion 페이지 내용의 정확성 확인

## 테스트 실행 순서

### 1단계: 기본 기능 테스트
1. 환경 설정 확인
2. YouTube Channel API 테스트
3. YouTube Video Info API 테스트
4. YouTube Script API 테스트

### 2단계: 요약 기능 테스트
1. AI Service Status 확인
2. Summary Generate API 테스트
3. Summary Data API 테스트

### 3단계: 발행 기능 테스트
1. Notion Publisher API 테스트
2. Content Publisher API 테스트

### 4단계: 통합 테스트
1. N8N Webhook 테스트
2. 전체 워크플로우 테스트

### 5단계: 에러 및 성능 테스트
1. 에러 케이스 테스트
2. 성능 테스트
3. 데이터 검증 테스트

## 테스트 결과 문서화

### R-1. 테스트 결과 기록
- [ ] 각 테스트 케이스별 실행 결과 기록
- [ ] 성공/실패 케이스 분류
- [ ] 에러 메시지 및 로그 수집
- [ ] 응답 시간 측정 결과 기록

### R-2. 문제점 분석
- [ ] 실패한 테스트 케이스 분석
- [ ] 성능 병목 지점 식별
- [ ] 데이터 불일치 원인 분석

### R-3. 개선 사항 제안
- [ ] API 응답 시간 개선 방안
- [ ] 에러 처리 개선 방안
- [ ] 데이터 검증 강화 방안

## 자동화 고려사항

### A-1. 테스트 자동화 준비
- [ ] Postman 컬렉션을 Newman으로 실행 가능한 형태로 변환
- [ ] CI/CD 파이프라인에 통합할 수 있는 스크립트 작성
- [ ] 테스트 결과 리포트 자동 생성 설정

### A-2. 모니터링 설정
- [ ] API 응답 시간 모니터링 설정
- [ ] 에러율 모니터링 설정
- [ ] 데이터베이스 성능 모니터링 설정 