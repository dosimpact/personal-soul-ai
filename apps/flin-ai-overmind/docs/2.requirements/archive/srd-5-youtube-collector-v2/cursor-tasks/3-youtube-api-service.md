# YouTube Collector V2 - YouTube API 서비스 구현

## 개요
YouTube Data API v3를 활용하여 채널 및 비디오 정보를 수집하는 서비스를 구현합니다.

## 작업 목록

### 1. YouTube API 서비스 기본 구조
- [ ] `services/youtube-api-v2.service.ts` 생성
- [ ] `collectors/youtube-api-collector.ts` 생성 (라이브러리 레이어)
- [ ] YouTube Data API v3 클라이언트 설정
- [ ] API 키 관리 및 검증 로직
- [ ] 기본 에러 처리 및 재시도 메커니즘
- [ ] 수집 옵션 처리 로직 (`usingSaveDB`, `onlyFromDB`)

### 2. API 키 관리 기능
- [ ] API 키 유효성 검증 메서드
- [ ] 할당량 모니터링 기능
- [ ] API 키 순환 로직 (여러 키 지원)
- [ ] 할당량 초과 시 자동 대기 메커니즘

### 3. 채널 정보 수집 기능
- [ ] 채널 URL에서 채널 ID 추출
- [ ] 채널 기본 정보 조회 (제목, 설명, 구독자 수 등)
- [ ] 채널 통계 정보 조회
- [ ] 채널 브랜딩 정보 조회

### 4. 비디오 목록 수집 기능
- [ ] 채널의 비디오 목록 조회 (페이지네이션 지원)
- [ ] 비디오 기본 정보 수집
- [ ] 최신 비디오 우선 수집 로직
- [ ] 중복 비디오 처리 로직

### 5. 비디오 상세 정보 수집 기능
- [ ] 개별 비디오 상세 정보 조회
- [ ] 비디오 통계 정보 수집 (조회수, 좋아요 수, 댓글 수)
- [ ] 비디오 메타데이터 수집 (태그, 카테고리, 언어 등)
- [ ] 비디오 상태 확인 (공개/비공개, 제한 등)

### 6. 검색 기능
- [ ] 키워드 기반 비디오 검색
- [ ] 채널 기반 검색
- [ ] 날짜 범위 검색
- [ ] 정렬 옵션 지원

### 7. 할당량 관리
- [ ] API 호출 횟수 추적
- [ ] 할당량 사용량 모니터링
- [ ] 할당량 초과 시 알림
- [ ] 효율적인 API 호출 최적화

### 8. 에러 처리 및 재시도
- [ ] 네트워크 오류 처리
- [ ] API 오류 코드별 처리
- [ ] 지수 백오프 재시도 로직
- [ ] 부분 실패 시 데이터 보존

### 9. 응답 데이터 변환
- [ ] YouTube API 응답을 내부 형식으로 변환
- [ ] 데이터 정제 및 검증
- [ ] 누락된 데이터 처리
- [ ] 타입 안전성 보장
- [ ] 수집 옵션에 따른 데이터 처리 분기
- [ ] DB 저장 여부 결정 로직

### 10. 캐싱 및 성능 최적화
- [ ] API 응답 캐싱 (Redis 활용)
- [ ] 중복 요청 방지
- [ ] 배치 처리 지원
- [ ] 비동기 처리 최적화

### 11. 로깅 및 모니터링
- [ ] API 호출 로깅
- [ ] 성능 메트릭 수집
- [ ] 에러 로깅 및 알림
- [ ] 할당량 사용량 추적

### 12. 설정 관리
- [ ] API 엔드포인트 설정
- [ ] 요청 제한 설정
- [ ] 재시도 설정
- [ ] 캐시 설정

## 완료 조건
- [ ] YouTube Data API v3와 정상 통신
- [ ] 채널 정보 수집이 정상 동작
- [ ] 비디오 목록 수집이 정상 동작
- [ ] 에러 처리 및 재시도가 정상 동작
- [ ] 할당량 관리가 정상 동작
- [ ] 응답 시간이 요구사항 충족 (5초 이내)

## API 메서드 목록

### 채널 관련
- `extractChannelId(url: string): Promise<string>`
- `getChannelInfo(channelId: string, options?: CollectionOptions): Promise<ChannelInfo>`
- `getChannelStatistics(channelId: string, options?: CollectionOptions): Promise<ChannelStatistics>`

### 비디오 관련
- `getChannelVideos(channelId: string, options?: VideoListOptions): Promise<VideoListResponse>`
- `getVideoInfo(videoId: string, options?: CollectionOptions): Promise<VideoInfo>`
- `getVideoStatistics(videoId: string, options?: CollectionOptions): Promise<VideoStatistics>`

### 검색 관련
- `searchVideos(query: string, options?: SearchOptions): Promise<SearchResponse>`
- `searchChannels(query: string, options?: SearchOptions): Promise<SearchResponse>`

### 유틸리티
- `validateApiKey(): Promise<ApiKeyValidation>`
- `getQuotaUsage(): Promise<QuotaUsage>`

### 인터페이스 정의
```typescript
interface CollectionOptions {
  usingSaveDB?: boolean;  // 데이터 수집 후 DB 저장 여부
  onlyFromDB?: boolean;   // DB 데이터만 조회할지 여부
}
```

## 참고 사항
- YouTube Data API v3 할당량 제한 고려
- 네트워크 지연 및 오류 상황 대비
- 데이터 일관성 및 정합성 보장
- 확장 가능한 구조로 설계 