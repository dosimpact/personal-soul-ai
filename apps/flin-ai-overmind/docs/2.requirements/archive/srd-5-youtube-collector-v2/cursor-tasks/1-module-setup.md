# YouTube Collector V2 - 모듈 설정 및 구조 구축

## 개요
YouTube Collector V2 모듈의 기본 구조를 구축하고 필요한 의존성을 설정합니다.

## 작업 목록

### 1. 모듈 디렉터리 구조 생성
- [ ] `src/youtube-collector-v2/` 디렉터리 생성
- [ ] 하위 디렉터리 구조 생성:
  - [ ] `controllers/`
  - [ ] `services/`
  - [ ] `collectors/` (YouTube API/youtube-dl 라이브러리 레이어)
  - [ ] `repositories/` (데이터베이스 저장 레이어)
  - [ ] `entities/`
  - [ ] `dto/`
  - [ ] `interfaces/`
  - [ ] `utils/`

### 2. 모듈 파일 생성
- [ ] `youtube-collector-v2.module.ts` 생성
- [ ] 모듈 설정 및 의존성 주입 구성

### 3. 환경 설정
- [ ] YouTube Data API v3 키 설정
- [ ] 환경 변수 스키마 업데이트 (`env.schema.ts`)
- [ ] 설정 서비스에 YouTube API 관련 설정 추가

### 4. 공통 유틸리티
- [ ] YouTube URL 파싱 유틸리티 함수
- [ ] API 응답 표준화 유틸리티
- [ ] 에러 처리 유틸리티

### 5. 인터페이스 정의
- [ ] YouTube API 응답 인터페이스
- [ ] 데이터 수집 상태 인터페이스
- [ ] 에러 응답 인터페이스
- [ ] 수집 옵션 인터페이스 (`usingSaveDB`, `onlyFromDB`)
- [ ] Collector 레이어 인터페이스
- [ ] Repository 레이어 인터페이스

### 6. 의존성 설치
- [ ] YouTube Data API v3 클라이언트 라이브러리
- [ ] 자막 다운로드 라이브러리 (youtube-transcript-api)
- [ ] 이미지 처리 라이브러리 (필요시)

### 7. 기본 설정 파일
- [ ] API 엔드포인트 상수 정의
- [ ] 기본 설정값 정의
- [ ] 타입 정의 파일
- [ ] 수집 옵션 기본값 설정
- [ ] 레이어별 설정 분리

## 완료 조건
- [ ] 모듈이 정상적으로 로드됨
- [ ] 기본 디렉터리 구조가 생성됨
- [ ] 환경 변수가 올바르게 설정됨
- [ ] 의존성이 정상적으로 설치됨

## 참고 사항
- 기존 `youtube-collector` 모듈과 완전히 독립적으로 구현
- TypeORM 엔티티는 별도 테이블 사용
- API 응답 형식은 표준화된 형태로 통일
- **레이어 분리**: Collector(라이브러리)와 Repository(DB) 레이어 명확히 구분
- **유연한 옵션**: `usingSaveDB`, `onlyFromDB` 옵션으로 데이터 수집/저장 제어 