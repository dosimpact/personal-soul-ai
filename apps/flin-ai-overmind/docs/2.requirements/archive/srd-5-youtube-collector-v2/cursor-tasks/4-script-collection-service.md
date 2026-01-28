# YouTube Collector V2 - 스크립트 수집 서비스 구현

## 개요
YouTube 비디오의 자막(스크립트)을 다운로드하고 처리하는 서비스를 구현합니다.

## 작업 목록

### 1. 스크립트 수집 서비스 기본 구조
- [ ] `services/youtube-script-v2.service.ts` 생성
- [ ] `collectors/youtube-script-collector.ts` 생성 (라이브러리 레이어)
- [ ] youtube-transcript-api 라이브러리 설정
- [ ] 기본 에러 처리 및 재시도 메커니즘
- [ ] 다국어 자막 지원 설정
- [ ] 수집 옵션 처리 로직 (`usingSaveDB`, `onlyFromDB`)

### 2. 자막 다운로드 기능
- [ ] 비디오 URL에서 자막 목록 조회
- [ ] 사용 가능한 언어별 자막 확인
- [ ] 자막 다운로드 및 텍스트 추출
- [ ] 자막 형식 변환 (SRT, VTT 등)

### 3. 다국어 자막 처리
- [ ] 한국어 자막 우선 처리
- [ ] 영어 자막 대체 처리
- [ ] 기타 언어 자막 지원
- [ ] 자막 언어 감지 및 분류

### 4. 자막 데이터 처리
- [ ] 자막 텍스트 정제 및 정규화
- [ ] 시간 정보 파싱 및 변환
- [ ] 세그먼트별 분할 처리
- [ ] 단어 수 계산 및 통계

### 5. 자막 품질 관리
- [ ] 자막 신뢰도 평가
- [ ] 자동 생성 vs 수동 생성 구분
- [ ] 자막 완성도 검증
- [ ] 품질 기준에 따른 필터링

### 6. 자막 저장 및 관리
- [ ] 데이터베이스 저장 로직
- [ ] 중복 자막 처리
- [ ] 버전 관리
- [ ] 자막 업데이트 처리

### 7. 자막 검색 및 조회
- [ ] 비디오별 자막 조회
- [ ] 언어별 자막 조회
- [ ] 키워드 기반 자막 검색
- [ ] 시간대별 자막 조회

### 8. 자막 변환 및 포맷팅
- [ ] JSON 형식으로 변환
- [ ] 마크다운 형식 변환
- [ ] 순수 텍스트 추출
- [ ] HTML 형식 변환

### 9. 에러 처리 및 재시도
- [ ] 자막 없음 처리
- [ ] 네트워크 오류 재시도
- [ ] 부분 실패 처리
- [ ] 대체 자막 소스 활용

### 10. 성능 최적화
- [ ] 배치 처리 지원
- [ ] 캐싱 메커니즘
- [ ] 비동기 처리
- [ ] 메모리 효율성 개선

### 11. 로깅 및 모니터링
- [ ] 자막 수집 로그
- [ ] 성공/실패 통계
- [ ] 처리 시간 모니터링
- [ ] 품질 메트릭 수집

### 12. 설정 관리
- [ ] 지원 언어 설정
- [ ] 품질 기준 설정
- [ ] 재시도 설정
- [ ] 캐시 설정

## 완료 조건
- [ ] YouTube 자막 다운로드가 정상 동작
- [ ] 다국어 자막 처리가 정상 동작
- [ ] 자막 데이터 저장이 정상 동작
- [ ] 에러 처리 및 재시도가 정상 동작
- [ ] 자막 품질 관리가 정상 동작

## API 메서드 목록

### 자막 수집
- `getAvailableTranscripts(videoId: string): Promise<TranscriptInfo[]>`
- `downloadTranscript(videoId: string, language?: string, options?: CollectionOptions): Promise<TranscriptData>`
- `downloadAllTranscripts(videoId: string, options?: CollectionOptions): Promise<TranscriptData[]>`

### 자막 처리
- `processTranscript(transcript: TranscriptData): Promise<ProcessedScript>`
- `extractSegments(transcript: TranscriptData): Promise<ScriptSegment[]>`
- `calculateStatistics(script: ProcessedScript): Promise<ScriptStatistics>`

### 자막 저장
- `saveScript(videoId: string, script: ProcessedScript): Promise<void>`
- `updateScript(videoId: string, script: ProcessedScript): Promise<void>`
- `getScript(videoId: string, language?: string, options?: CollectionOptions): Promise<ProcessedScript>`

### 자막 검색
- `searchScripts(query: string, options?: SearchOptions): Promise<SearchResult[]>`
- `getScriptsByTimeRange(videoId: string, startTime: number, endTime: number): Promise<ScriptSegment[]>`

### 유틸리티
- `validateTranscript(transcript: TranscriptData): Promise<ValidationResult>`
- `convertFormat(script: ProcessedScript, format: string): Promise<string>`

## 데이터 구조

### TranscriptData
```typescript
interface TranscriptData {
  language: string;
  type: 'auto' | 'manual';
  segments: TranscriptSegment[];
  duration: number;
  confidence?: number;
}

interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  confidence?: number;
}
```

### ProcessedScript
```typescript
interface ProcessedScript {
  videoId: string;
  language: string;
  scriptType: string;
  content: string;
  wordCount: number;
  duration: number;
  segments: ScriptSegment[];
  confidence: number;
  isPrimary: boolean;
}
```

## 참고 사항
- youtube-transcript-api 라이브러리 활용
- 자막 품질 및 신뢰도 고려
- 다국어 지원 및 언어 감지
- 대용량 자막 처리 최적화
- 자막 없음 상황 대비 