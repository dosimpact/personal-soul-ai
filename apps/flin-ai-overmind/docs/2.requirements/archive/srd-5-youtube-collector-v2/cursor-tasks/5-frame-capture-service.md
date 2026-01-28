# YouTube Collector V2 - 프레임 캡처 서비스 구현

## 개요
YouTube 비디오의 썸네일 및 특정 시간대의 프레임을 캡처하는 서비스를 구현합니다.

## 작업 목록

### 1. 프레임 캡처 서비스 기본 구조
- [ ] `services/youtube-frame-v2.service.ts` 생성
- [ ] `collectors/youtube-frame-collector.ts` 생성 (라이브러리 레이어)
- [ ] 이미지 다운로드 및 처리 라이브러리 설정
- [ ] 파일 시스템 관리 로직
- [ ] 기본 에러 처리 및 재시도 메커니즘
- [ ] 수집 옵션 처리 로직 (`usingSaveDB`, `onlyFromDB`)

### 2. 썸네일 추출 기능
- [ ] YouTube 비디오 썸네일 URL 추출
- [ ] 다양한 해상도 썸네일 지원
- [ ] 썸네일 다운로드 및 저장
- [ ] 썸네일 메타데이터 수집

### 3. 프레임 캡처 기능
- [ ] 특정 시간대 프레임 캡처
- [ ] 여러 시간대 일괄 캡처
- [ ] 프레임 품질 설정
- [ ] 프레임 크기 조정

### 4. 이미지 처리 및 최적화
- [ ] 이미지 포맷 변환 (JPEG, PNG, WebP)
- [ ] 이미지 압축 및 최적화
- [ ] 이미지 리사이징
- [ ] 이미지 품질 조정

### 5. 파일 시스템 관리
- [ ] 이미지 파일 저장 경로 관리
- [ ] 파일명 생성 규칙
- [ ] 중복 파일 처리
- [ ] 파일 정리 및 아카이빙

### 6. 이미지 메타데이터 처리
- [ ] 이미지 크기 정보 수집
- [ ] 파일 크기 계산
- [ ] 이미지 포맷 정보
- [ ] EXIF 데이터 처리 (필요시)

### 7. 배치 처리 지원
- [ ] 여러 비디오 일괄 처리
- [ ] 시간대별 프레임 캡처
- [ ] 진행률 추적
- [ ] 실패한 항목 재처리

### 8. 캐싱 및 성능 최적화
- [ ] 이미지 캐싱 메커니즘
- [ ] 중복 다운로드 방지
- [ ] 비동기 처리
- [ ] 메모리 효율성 개선

### 9. 에러 처리 및 재시도
- [ ] 네트워크 오류 처리
- [ ] 이미지 다운로드 실패 처리
- [ ] 파일 시스템 오류 처리
- [ ] 재시도 로직 구현

### 10. 로깅 및 모니터링
- [ ] 프레임 캡처 로그
- [ ] 성공/실패 통계
- [ ] 처리 시간 모니터링
- [ ] 저장 공간 사용량 추적

### 11. 설정 관리
- [ ] 이미지 품질 설정
- [ ] 파일 포맷 설정
- [ ] 저장 경로 설정
- [ ] 캐시 설정

### 12. 보안 및 접근 제어
- [ ] 파일 접근 권한 관리
- [ ] 안전한 파일명 생성
- [ ] 경로 순회 공격 방지
- [ ] 파일 크기 제한

## 완료 조건
- [ ] YouTube 썸네일 추출이 정상 동작
- [ ] 프레임 캡처가 정상 동작
- [ ] 이미지 저장이 정상 동작
- [ ] 에러 처리 및 재시도가 정상 동작
- [ ] 성능 최적화가 적용됨

## API 메서드 목록

### 썸네일 관련
- `getThumbnailUrls(videoId: string): Promise<ThumbnailInfo[]>`
- `downloadThumbnail(videoId: string, quality?: string, options?: CollectionOptions): Promise<ThumbnailData>`
- `saveThumbnail(videoId: string, thumbnail: ThumbnailData): Promise<void>`

### 프레임 캡처
- `captureFrame(videoId: string, timePosition: number, captureOptions?: CaptureOptions, collectionOptions?: CollectionOptions): Promise<FrameData>`
- `captureMultipleFrames(videoId: string, timePositions: number[], captureOptions?: CaptureOptions, collectionOptions?: CollectionOptions): Promise<FrameData[]>`
- `captureFrameRange(videoId: string, startTime: number, endTime: number, interval: number, captureOptions?: CaptureOptions, collectionOptions?: CollectionOptions): Promise<FrameData[]>`

### 이미지 처리
- `processImage(imageBuffer: Buffer, options?: ProcessOptions): Promise<ProcessedImage>`
- `resizeImage(imageBuffer: Buffer, width: number, height: number): Promise<Buffer>`
- `convertFormat(imageBuffer: Buffer, format: string): Promise<Buffer>`

### 파일 관리
- `saveImage(filePath: string, imageBuffer: Buffer): Promise<void>`
- `getImageMetadata(filePath: string): Promise<ImageMetadata>`
- `cleanupOldImages(daysToKeep: number): Promise<void>`

### 유틸리티
- `generateFileName(videoId: string, type: string, timestamp?: number): string`
- `validateImageFile(filePath: string): Promise<boolean>`
- `getStorageUsage(): Promise<StorageUsage>`

## 데이터 구조

### ThumbnailInfo
```typescript
interface ThumbnailInfo {
  url: string;
  width: number;
  height: number;
  quality: string;
}
```

### ThumbnailData
```typescript
interface ThumbnailData {
  videoId: string;
  url: string;
  imageBuffer: Buffer;
  width: number;
  height: number;
  fileSize: number;
  format: string;
}
```

### FrameData
```typescript
interface FrameData {
  videoId: string;
  timePosition: number;
  frameType: string;
  imageUrl: string;
  filePath: string;
  width: number;
  height: number;
  fileSize: number;
  format: string;
}
```

### CaptureOptions
```typescript
interface CaptureOptions {
  quality?: string;
  format?: string;
  width?: number;
  height?: number;
  compression?: number;
}
```

## 참고 사항
- YouTube 썸네일 API 활용
- 이미지 처리 라이브러리 선택 (Sharp, Jimp 등)
- 파일 시스템 보안 고려
- 대용량 이미지 처리 최적화
- 저장 공간 관리 및 정리 