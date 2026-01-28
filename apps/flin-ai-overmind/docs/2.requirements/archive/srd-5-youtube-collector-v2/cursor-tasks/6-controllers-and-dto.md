# YouTube Collector V2 - 컨트롤러 및 DTO 구현

## 개요
YouTube Collector V2 모듈의 REST API 컨트롤러와 데이터 전송 객체(DTO)를 구현합니다.

## 작업 목록

### 1. DTO 정의

#### 1.1 공통 DTO
- [ ] `dto/common-v2.dto.ts` 생성
- [ ] 공통 응답 형식 정의
- [ ] 에러 응답 형식 정의
- [ ] 페이지네이션 DTO 정의
- [ ] 수집 옵션 DTO 정의 (`usingSaveDB`, `onlyFromDB`)

#### 1.2 채널 관련 DTO
- [ ] `dto/channel-v2.dto.ts` 생성
- [ ] 채널 정보 조회 요청 DTO
- [ ] 채널 정보 응답 DTO
- [ ] 채널 목록 조회 DTO
- [ ] 채널 생성/수정 DTO

#### 1.3 비디오 관련 DTO
- [ ] `dto/video-v2.dto.ts` 생성
- [ ] 비디오 정보 조회 요청 DTO
- [ ] 비디오 정보 응답 DTO
- [ ] 비디오 목록 조회 DTO
- [ ] 비디오 수집 요청 DTO

#### 1.4 스크립트 관련 DTO
- [ ] `dto/script-v2.dto.ts` 생성
- [ ] 스크립트 다운로드 요청 DTO
- [ ] 스크립트 응답 DTO
- [ ] 스크립트 검색 DTO
- [ ] 스크립트 변환 DTO

#### 1.5 프레임 관련 DTO
- [ ] `dto/frame-v2.dto.ts` 생성
- [ ] 프레임 캡처 요청 DTO
- [ ] 프레임 응답 DTO
- [ ] 썸네일 요청 DTO
- [ ] 배치 캡처 DTO

### 2. 컨트롤러 구현

#### 2.1 YouTube API 컨트롤러
- [ ] `controllers/youtube-api-v2.controller.ts` 생성
- [ ] API 키 검증 엔드포인트
- [ ] 채널 ID 추출 엔드포인트
- [ ] 할당량 조회 엔드포인트
- [ ] API 상태 확인 엔드포인트

#### 2.2 채널 컨트롤러
- [ ] `controllers/youtube-channel-v2.controller.ts` 생성
- [ ] 채널 정보 조회 엔드포인트
- [ ] 채널 비디오 목록 조회 엔드포인트
- [ ] 채널 통계 조회 엔드포인트
- [ ] 채널 검색 엔드포인트

#### 2.3 비디오 컨트롤러
- [ ] `controllers/youtube-video-v2.controller.ts` 생성
- [ ] 비디오 정보 조회 엔드포인트
- [ ] 비디오 상세 정보 수집 엔드포인트
- [ ] 비디오 통계 조회 엔드포인트
- [ ] 비디오 검색 엔드포인트

#### 2.4 스크립트 컨트롤러
- [ ] `controllers/youtube-script-v2.controller.ts` 생성
- [ ] 스크립트 다운로드 엔드포인트
- [ ] 스크립트 수집 및 저장 엔드포인트
- [ ] 스크립트 조회 엔드포인트
- [ ] 스크립트 검색 엔드포인트

#### 2.5 프레임 컨트롤러
- [ ] `controllers/youtube-frame-v2.controller.ts` 생성
- [ ] 썸네일 추출 엔드포인트
- [ ] 프레임 캡처 엔드포인트
- [ ] 배치 프레임 캡처 엔드포인트
- [ ] 프레임 조회 엔드포인트

### 3. API 엔드포인트 구현

#### 3.1 YouTube API 관리
- [ ] `GET /youtube-collector-v2/api/validate-key` - API 키 검증
- [ ] `GET /youtube-collector-v2/api/extract-channel-id` - 채널 ID 추출
- [ ] `GET /youtube-collector-v2/api/quota` - 할당량 조회
- [ ] `GET /youtube-collector-v2/api/status` - API 상태 확인

#### 3.2 채널 관리 (수집 옵션 포함)
- [ ] `GET /youtube-collector-v2/channel/info?url={url}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 채널 정보 조회
- [ ] `GET /youtube-collector-v2/channel/{channelId}/videos?maxResults={maxResults}&pageToken={pageToken}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 채널 비디오 목록
- [ ] `GET /youtube-collector-v2/channel/{channelId}/statistics?usingSaveDB={boolean}&onlyFromDB={boolean}` - 채널 통계
- [ ] `GET /youtube-collector-v2/channel/search?q={query}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 채널 검색

#### 3.3 비디오 관리 (수집 옵션 포함)
- [ ] `GET /youtube-collector-v2/video/info?url={url}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 비디오 정보 조회
- [ ] `POST /youtube-collector-v2/video/collect` - 비디오 정보 수집
- [ ] `GET /youtube-collector-v2/video/{videoId}/statistics?usingSaveDB={boolean}&onlyFromDB={boolean}` - 비디오 통계
- [ ] `GET /youtube-collector-v2/video/search?q={query}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 비디오 검색

#### 3.4 스크립트 관리 (수집 옵션 포함)
- [ ] `GET /youtube-collector-v2/script/download?url={url}&langs={langs}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 스크립트 다운로드
- [ ] `POST /youtube-collector-v2/script/collect-and-save` - 스크립트 수집 및 저장
- [ ] `GET /youtube-collector-v2/script/{videoId}?usingSaveDB={boolean}&onlyFromDB={boolean}` - 스크립트 조회
- [ ] `GET /youtube-collector-v2/script/search?q={query}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 스크립트 검색

#### 3.5 프레임 관리 (수집 옵션 포함)
- [ ] `GET /youtube-collector-v2/frame/thumbnail?url={url}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 썸네일 추출
- [ ] `GET /youtube-collector-v2/frame/capture?url={url}&time={time}&type={type}&usingSaveDB={boolean}&onlyFromDB={boolean}` - 프레임 캡처
- [ ] `POST /youtube-collector-v2/frame/batch-capture` - 배치 프레임 캡처
- [ ] `GET /youtube-collector-v2/frame/{videoId}?usingSaveDB={boolean}&onlyFromDB={boolean}` - 프레임 조회



### 4. 유효성 검증

#### 4.1 DTO 유효성 검증
- [ ] Zod 스키마 정의
- [ ] 입력 데이터 검증
- [ ] 에러 메시지 정의
- [ ] 커스텀 유효성 검증 규칙

#### 4.2 파라미터 검증
- [ ] URL 파라미터 검증
- [ ] 쿼리 파라미터 검증
- [ ] 요청 본문 검증
- [ ] 파일 업로드 검증

### 5. 에러 처리

#### 5.1 전역 에러 처리
- [ ] 예외 필터 구현
- [ ] 에러 응답 형식 표준화
- [ ] 로깅 및 모니터링
- [ ] 사용자 친화적 에러 메시지

#### 5.2 컨트롤러별 에러 처리
- [ ] API별 특화 에러 처리
- [ ] 비즈니스 로직 에러 처리
- [ ] 외부 API 에러 처리
- [ ] 데이터베이스 에러 처리

### 6. 문서화

#### 6.1 Swagger 문서
- [ ] API 문서 자동 생성
- [ ] 엔드포인트 설명 추가
- [ ] 요청/응답 예시 추가
- [ ] 에러 코드 문서화

#### 6.2 API 테스트
- [ ] Postman 컬렉션 생성
- [ ] 테스트 케이스 작성
- [ ] 환경 변수 설정
- [ ] 자동화된 테스트 스크립트

## 완료 조건
- [ ] 모든 컨트롤러가 정상적으로 구현됨
- [ ] DTO 유효성 검증이 정상 동작
- [ ] API 엔드포인트가 올바르게 라우팅됨
- [ ] 에러 처리가 표준화됨
- [ ] API 문서가 자동 생성됨

## API 응답 형식

### 성공 응답
```json
{
  "success": true,
  "data": {
    // 실제 데이터
  },
  "message": "요청이 성공적으로 처리되었습니다"
}
```

### 에러 응답
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": "상세 에러 정보"
  }
}
```

## 참고 사항
- RESTful API 설계 원칙 준수
- 일관된 응답 형식 사용
- 적절한 HTTP 상태 코드 사용
- 보안 고려사항 적용
- 성능 최적화 고려 