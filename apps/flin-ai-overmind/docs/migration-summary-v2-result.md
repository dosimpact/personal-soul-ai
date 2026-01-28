# Summary Data Migration Script 구현 완료

## 구현된 내용

### 1. 마이그레이션 스크립트 생성
**파일**: `scripts/migrate-summary-to-v2.ts`

#### 주요 기능
- `summary_data_youtube_video_script` → `summary_youtube_video_script_v2` 데이터 마이그레이션
- 배치 처리로 대용량 데이터 안전하게 처리
- 중복 체크 로직 (video_id + prompt_type + language_code)
- 진행상황 실시간 로깅
- 에러 핸들링 및 롤백 지원

#### 데이터 변환 로직
```typescript
// 기존 필드 → 새 테이블 매핑
summary_general_ko  → summary + prompt_type='summaryGeneral' + language_code='ko'
summary_3line_ko    → summary + prompt_type='summary3line' + language_code='ko'  
summary_article_ko  → summary + prompt_type='summaryArticle' + language_code='ko'
summary_qna_ko      → summary + prompt_type='summaryQnA' + language_code='ko'
```

#### 언어 코드 자동 추출
- 필드명 suffix에서 언어 코드 추출 (`_ko`, `_en` 등)
- 기본값: `ko`

#### 기타 필드 매핑
- `prompt_version_code` → `prompt_version`
- `upload_date` 문자열 → Date 타입 변환
- 비디오 메타데이터 그대로 복사

### 2. package.json 스크립트 추가
```json
"migrate:summary-v2": "pnpm dlx ts-node scripts/migrate-summary-to-v2.ts"
```

## 사용 방법

### 실행 명령어
```bash
npm run migrate:summary-v2
```

### 실행 결과 예시
```
🚀 Summary 데이터 마이그레이션 시작
==================================================
✅ 데이터베이스 연결 성공
📦 배치 처리 중... (offset: 0, limit: 100)
📊 100개 레코드 처리 중...
✅ 삽입: ABC123 - summaryGeneral (ko)
✅ 삽입: ABC123 - summary3line (ko)
⏭️  스킵: DEF456 - summaryGeneral (ko) - 이미 존재
📈 진행상황: 100개 레코드 처리 완료
------------------------------
==================================================
🎉 마이그레이션 완료!
📊 총 처리된 레코드: 1500개
✅ 데이터베이스 연결 종료
```

## 주요 특징

### 안전성
- 중복 데이터 자동 스킵
- 기존 데이터 보존 (삭제하지 않음)
- 배치 처리로 메모리 효율성
- 트랜잭션 단위 처리

### 확장성
- 다양한 언어 코드 지원
- 새로운 prompt_type 쉽게 추가 가능
- 배치 크기 조정 가능

### 모니터링
- 실시간 진행상황 표시
- 상세한 로깅
- 에러 발생 시 명확한 메시지

## 기술 스택
- TypeScript
- TypeORM
- PostgreSQL
- NestJS ConfigService

## 주의사항
- 실행 전 데이터베이스 백업 권장
- `.env.local` 파일에 올바른 DB 연결 정보 필요
- 마이그레이션 중 다른 작업 중단 권장
