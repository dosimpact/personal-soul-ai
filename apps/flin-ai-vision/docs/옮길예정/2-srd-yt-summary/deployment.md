# Video Summary V2 배포 가이드

## 환경변수 설정

### 개발 환경 (.env.local)
```bash
# YouTube Script Downloader API
NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL=http://localhost:4000

# Summary API
NEXT_PUBLIC_SUMMARY_API_URL=http://localhost:4000
```

### 스테이징 환경
```bash
# YouTube Script Downloader API
NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL=https://staging-api.example.com

# Summary API
NEXT_PUBLIC_SUMMARY_API_URL=https://staging-api.example.com
```

### 프로덕션 환경
```bash
# YouTube Script Downloader API
NEXT_PUBLIC_YOUTUBE_SCRIPT_V2_API_URL=https://api.example.com

# Summary API
NEXT_PUBLIC_SUMMARY_API_URL=https://api.example.com
```

## 빌드 및 배포

### 1. 빌드 테스트
```bash
# 의존성 설치
npm install

# 타입 체크
npm run type-check

# 린트 체크
npm run lint

# 빌드 테스트
npm run build
```

### 2. 배포
```bash
# Vercel 배포
vercel --prod

# 또는 기존 배포 플랫폼 사용
npm run deploy
```

## 모니터링

### 1. 로그 모니터링
- API 호출 성공/실패 로그 확인
- 에러 발생 시 알림 설정

### 2. 성능 모니터링
- 페이지 로딩 시간 측정
- API 응답 시간 모니터링

### 3. 사용자 행동 분석
- 요약 생성 성공률 추적
- 에러 발생 패턴 분석

## 트러블슈팅

### 1. API 연결 오류
- 환경변수 설정 확인
- API 서버 상태 확인
- 네트워크 연결 확인

### 2. 빌드 오류
- TypeScript 타입 오류 수정
- 의존성 버전 충돌 해결
- 환경변수 누락 확인

### 3. 런타임 오류
- 브라우저 콘솔 로그 확인
- 서버 로그 확인
- API 응답 형식 확인

## 롤백 절차

### 1. 이전 버전으로 롤백
```bash
# Git 태그로 롤백
git checkout v1.0.0

# 또는 특정 커밋으로 롤백
git checkout <commit-hash>
```

### 2. 환경변수 롤백
- 이전 환경변수 설정으로 복원
- API 엔드포인트 URL 확인

### 3. 데이터베이스 롤백 (필요시)
- 백업 데이터 복원
- 스키마 변경 롤백

## 보안 고려사항

### 1. API 키 보안
- 환경변수로 API 키 관리
- 클라이언트 사이드 노출 방지

### 2. 입력 검증
- YouTube URL 유효성 검사
- XSS 공격 방지

### 3. CORS 설정
- 허용된 도메인만 접근 가능하도록 설정
- API 서버 CORS 정책 확인 