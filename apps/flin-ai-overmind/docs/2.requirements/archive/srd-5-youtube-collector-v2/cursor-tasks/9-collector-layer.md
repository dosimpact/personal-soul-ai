# YouTube Collector V2 - Collector 레이어 구현

## 개요
YouTube API 및 youtube-dl 라이브러리를 활용한 데이터 수집 레이어를 구현합니다. 이 레이어는 외부 라이브러리와의 상호작용을 담당하며, Repository 레이어와 분리되어 있습니다.

## 작업 목록

### 1. Collector 레이어 기본 구조

#### 1.1 기본 인터페이스 정의
- [ ] `collectors/interfaces/collector.interface.ts` 생성
- [ ] 기본 Collector 인터페이스 정의
- [ ] 수집 옵션 인터페이스 정의
- [ ] 수집 결과 인터페이스 정의

#### 1.2 공통 유틸리티
- [ ] `collectors/utils/collector-utils.ts` 생성
- [ ] 수집 옵션 처리 유틸리티
- [ ] 에러 처리 유틸리티
- [ ] 재시도 로직 유틸리티

### 2. YouTube API Collector

#### 2.1 YouTube API Collector 구현
- [ ] `collectors/youtube-api-collector.ts` 생성
- [ ] YouTube Data API v3 클라이언트 설정
- [ ] API 키 관리 및 검증
- [ ] 할당량 관리 로직

#### 2.2 채널 정보 수집
- [ ] 채널 ID 추출 메서드
- [ ] 채널 기본 정보 수집
- [ ] 채널 통계 정보 수집
- [ ] 채널 브랜딩 정보 수집

#### 2.3 비디오 정보 수집
- [ ] 채널 비디오 목록 수집
- [ ] 개별 비디오 상세 정보 수집
- [ ] 비디오 통계 정보 수집
- [ ] 비디오 메타데이터 수집

#### 2.4 검색 기능
- [ ] 키워드 기반 비디오 검색
- [ ] 채널 기반 검색
- [ ] 날짜 범위 검색
- [ ] 정렬 옵션 지원

### 3. YouTube Script Collector

#### 3.1 Script Collector 구현
- [ ] `collectors/youtube-script-collector.ts` 생성
- [ ] youtube-transcript-api 라이브러리 설정
- [ ] 다국어 자막 지원
- [ ] 자막 품질 관리

#### 3.2 자막 다운로드
- [ ] 사용 가능한 자막 목록 조회
- [ ] 특정 언어 자막 다운로드
- [ ] 모든 언어 자막 다운로드
- [ ] 자막 형식 변환

#### 3.3 자막 처리
- [ ] 자막 텍스트 정제
- [ ] 시간 정보 파싱
- [ ] 세그먼트 분할
- [ ] 신뢰도 평가

### 4. YouTube Frame Collector

#### 4.1 Frame Collector 구현
- [ ] `collectors/youtube-frame-collector.ts` 생성
- [ ] 이미지 다운로드 라이브러리 설정
- [ ] 파일 시스템 관리
- [ ] 이미지 처리 최적화

#### 4.2 썸네일 수집
- [ ] 썸네일 URL 추출
- [ ] 다양한 해상도 썸네일 지원
- [ ] 썸네일 다운로드
- [ ] 썸네일 메타데이터 수집

#### 4.3 프레임 캡처
- [ ] 특정 시간대 프레임 캡처
- [ ] 여러 시간대 일괄 캡처
- [ ] 프레임 품질 설정
- [ ] 프레임 크기 조정

### 5. YouTube DL Collector

#### 5.1 YouTube DL Collector 구현
- [ ] `collectors/youtube-dl-collector.ts` 생성
- [ ] youtube-dl 라이브러리 설정
- [ ] 대체 수집 방법 제공
- [ ] 폴백 메커니즘 구현

#### 5.2 대체 수집 기능
- [ ] YouTube API 실패 시 대체 수집
- [ ] 추가 메타데이터 수집
- [ ] 고급 옵션 지원
- [ ] 커스텀 추출기 지원

### 6. 수집 옵션 처리

#### 6.1 옵션 인터페이스
- [ ] `collectors/interfaces/collection-options.interface.ts` 생성
- [ ] `usingSaveDB` 옵션 처리
- [ ] `onlyFromDB` 옵션 처리
- [ ] 기타 수집 옵션 정의

#### 6.2 옵션 검증
- [ ] 옵션 유효성 검사
- [ ] 옵션 기본값 설정
- [ ] 옵션 조합 검증
- [ ] 옵션 우선순위 처리

### 7. 에러 처리 및 재시도

#### 7.1 에러 처리
- [ ] 네트워크 오류 처리
- [ ] API 오류 처리
- [ ] 라이브러리 오류 처리
- [ ] 사용자 정의 오류

#### 7.2 재시도 메커니즘
- [ ] 지수 백오프 재시도
- [ ] 최대 재시도 횟수 설정
- [ ] 재시도 간격 조정
- [ ] 재시도 조건 정의

### 8. 성능 최적화

#### 8.1 캐싱 메커니즘
- [ ] 메모리 캐싱
- [ ] Redis 캐싱
- [ ] 캐시 무효화
- [ ] 캐시 키 관리

#### 8.2 배치 처리
- [ ] 배치 수집 지원
- [ ] 병렬 처리
- [ ] 진행률 추적
- [ ] 리소스 관리

### 9. 로깅 및 모니터링

#### 9.1 로깅
- [ ] 수집 로그 기록
- [ ] 성능 메트릭 수집
- [ ] 에러 로그 기록
- [ ] 디버그 로그

#### 9.2 모니터링
- [ ] 수집 성공률 모니터링
- [ ] 응답 시간 모니터링
- [ ] 리소스 사용량 모니터링
- [ ] 알림 설정

## 완료 조건
- [ ] 모든 Collector가 정상적으로 구현됨
- [ ] 수집 옵션이 올바르게 처리됨
- [ ] 에러 처리 및 재시도가 정상 동작
- [ ] 성능 최적화가 적용됨
- [ ] Repository 레이어와 명확히 분리됨

## Collector 메서드 목록

### YouTube API Collector
- `extractChannelId(url: string): Promise<string>`
- `getChannelInfo(channelId: string, options?: CollectionOptions): Promise<ChannelInfo>`
- `getChannelVideos(channelId: string, options?: VideoListOptions): Promise<VideoListResponse>`
- `getVideoInfo(videoId: string, options?: CollectionOptions): Promise<VideoInfo>`

### Script Collector
- `getAvailableTranscripts(videoId: string): Promise<TranscriptInfo[]>`
- `downloadTranscript(videoId: string, language?: string, options?: CollectionOptions): Promise<TranscriptData>`
- `downloadAllTranscripts(videoId: string, options?: CollectionOptions): Promise<TranscriptData[]>`

### Frame Collector
- `getThumbnailUrls(videoId: string): Promise<ThumbnailInfo[]>`
- `downloadThumbnail(videoId: string, quality?: string, options?: CollectionOptions): Promise<ThumbnailData>`
- `captureFrame(videoId: string, timePosition: number, options?: CaptureOptions): Promise<FrameData>`

### YouTube DL Collector
- `getVideoInfoWithDL(url: string, options?: CollectionOptions): Promise<VideoInfo>`
- `getScriptWithDL(videoId: string, options?: CollectionOptions): Promise<TranscriptData>`
- `getThumbnailWithDL(videoId: string, options?: CollectionOptions): Promise<ThumbnailData>`

## 인터페이스 정의

### CollectionOptions
```typescript
interface CollectionOptions {
  usingSaveDB?: boolean;    // 데이터 수집 후 DB 저장 여부
  onlyFromDB?: boolean;     // DB 데이터만 조회할지 여부
  retryCount?: number;      // 재시도 횟수
  timeout?: number;         // 타임아웃 (ms)
  cache?: boolean;          // 캐싱 사용 여부
}
```

### Collector Interface
```typescript
interface ICollector<T, O = CollectionOptions> {
  collect(input: string, options?: O): Promise<T>;
  validateInput(input: string): boolean;
  handleError(error: Error): Promise<never>;
}
```

## 참고 사항
- Repository 레이어와 완전히 분리된 구조
- 외부 라이브러리 의존성 최소화
- 확장 가능한 플러그인 구조
- 성능 및 안정성 우선 고려
- 테스트 용이성 확보 