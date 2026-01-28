# YouTube Script Classification API - Postman 테스트 가이드

## 📋 개요

이 문서는 YouTube Script Classification API를 Postman으로 테스트하는 방법을 설명합니다.

## 🚀 시작하기

### 1. Postman 컬렉션 import

1. Postman을 실행합니다
2. `Import` 버튼을 클릭합니다
3. `Classification-API-Test.postman_collection.json` 파일을 선택합니다
4. 컬렉션이 성공적으로 import됩니다

### 2. 환경 변수 설정

컬렉션의 변수들을 확인하고 필요에 따라 수정합니다:

| 변수명 | 기본값 | 설명 |
|--------|--------|------|
| `baseUrl` | `http://localhost:3000` | API 서버 기본 URL |
| `videoId` | `dQw4w9WgXcQ` | 테스트용 YouTube 비디오 ID |
| `requestId` | `` | 워크플로우 요청 ID (자동 설정) |
| `categoryId` | `1` | 카테고리 ID |

## 📊 API 테스트 카테고리

### 1. 📊 분류 관련 API

#### POST /api/classification/classify - 스크립트 분류
```json
{
  "videoId": "dQw4w9WgXcQ",
  "forceReclassify": false,
  "chunkSize": 5000,
  "overlapSize": 500,
  "temperature": 0.7
}
```

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "videoId": "dQw4w9WgXcQ",
    "categories": ["기술", "프로그래밍", "JavaScript"],
    "confidence": 0.85,
    "processingTime": 15000,
    "chunkCount": 3,
    "chunkResults": [...]
  },
  "message": "스크립트 분류가 완료되었습니다"
}
```

#### POST /api/classification/batch - 배치 분류
```json
{
  "videoIds": [
    "dQw4w9WgXcQ",
    "9bZkp7q19f0",
    "kJQP7kiw5Fk"
  ],
  "forceReclassify": false,
  "chunkSize": 5000,
  "overlapSize": 500,
  "temperature": 0.7
}
```

### 2. 🔄 워크플로우 관련 API

#### POST /api/classification/workflow/execute - 워크플로우 실행
```json
{
  "videoId": "dQw4w9WgXcQ",
  "forceReclassification": false,
  "priority": "normal"
}
```

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "requestId": "req_1703123456789_abc123def",
    "status": "accepted",
    "message": "워크플로우가 시작되었습니다",
    "estimatedTime": 300
  },
  "message": "워크플로우가 성공적으로 시작되었습니다"
}
```

#### GET /api/classification/workflow/progress/:requestId - 진행상황 조회
워크플로우 실행 후 반환된 `requestId`를 사용하여 진행상황을 조회합니다.

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "requestId": "req_1703123456789_abc123def",
    "videoId": "dQw4w9WgXcQ",
    "currentStep": "classification",
    "progress": 75,
    "overallStatus": "in_progress",
    "startTime": "2023-12-21T10:30:45.123Z",
    "lastUpdateTime": "2023-12-21T10:32:15.456Z",
    "estimatedTimeRemaining": 60
  },
  "message": "워크플로우 진행상황을 조회했습니다"
}
```

### 3. 📄 스크립트 조회 API

#### GET /api/classification/script/:videoId - 스크립트 조회
특정 YouTube 비디오의 스크립트를 조회합니다.

#### GET /api/classification/script/:videoId/exists - 존재 여부 확인
스크립트 존재 여부만 확인합니다.

**응답 예시:**
```json
{
  "success": true,
  "data": {
    "exists": true,
    "videoId": "dQw4w9WgXcQ"
  },
  "message": "스크립트가 존재합니다"
}
```

### 4. 🏷️ 카테고리 관리 API

#### POST /api/classification/categories - 카테고리 생성
```json
{
  "level_1": "기술",
  "level_2": "프로그래밍",
  "level_3": "JavaScript",
  "description": "JavaScript 관련 콘텐츠",
  "keywords": ["js", "javascript", "프론트엔드"],
  "is_active": true
}
```

#### GET /api/classification/categories/search - 카테고리 검색
쿼리 파라미터를 사용하여 카테고리를 검색합니다:
```
/api/classification/categories/search?level1=기술&keyword=프로그래밍&page=1&limit=10
```

## 🧪 테스트 시나리오

### 시나리오 1: 기본 분류 테스트
1. `POST /api/classification/classify` 실행
2. 응답에서 분류 결과 확인
3. `GET /api/classification/script/:videoId`로 스크립트 확인

### 시나리오 2: 워크플로우 테스트
1. `POST /api/classification/workflow/execute` 실행
2. 응답에서 `requestId` 확인
3. `GET /api/classification/workflow/progress/:requestId`로 진행상황 확인
4. 완료 후 결과 확인

### 시나리오 3: 카테고리 관리 테스트
1. `POST /api/classification/categories`로 카테고리 생성
2. `GET /api/classification/categories`로 전체 목록 확인
3. `PUT /api/classification/categories/:id`로 수정
4. `DELETE /api/classification/categories/:id`로 삭제

### 시나리오 4: 배치 처리 테스트
1. `POST /api/classification/batch`로 배치 분류 실행
2. `POST /api/classification/workflow/batch`로 배치 워크플로우 실행
3. `GET /api/classification/workflow/statistics`로 통계 확인

## 🔧 자동화된 테스트

컬렉션에는 자동화된 테스트 스크립트가 포함되어 있습니다:

### Pre-request Script
- 워크플로우 실행 후 `requestId`를 자동으로 변수에 저장

### Test Script
- 응답 시간 검증 (10초 이내)
- Content-Type 검증
- 성공/에러 응답 구조 검증

## 📝 테스트 데이터

### 샘플 YouTube 비디오 ID
- `dQw4w9WgXcQ` - Rick Astley - Never Gonna Give You Up
- `9bZkp7q19f0` - PSY - GANGNAM STYLE
- `kJQP7kiw5Fk` - Luis Fonsi - Despacito

### 샘플 카테고리 데이터
```json
{
  "level_1": "기술",
  "level_2": "프로그래밍",
  "level_3": "JavaScript",
  "description": "JavaScript 관련 콘텐츠",
  "keywords": ["js", "javascript", "프론트엔드"]
}
```

## ⚠️ 주의사항

1. **서버 실행**: 테스트 전에 API 서버가 실행 중인지 확인
2. **데이터베이스**: 필요한 테이블과 샘플 데이터가 준비되어 있는지 확인
3. **API 키**: OpenAI API 키가 설정되어 있는지 확인
4. **네트워크**: YouTube API 접근이 가능한지 확인

## 🐛 문제 해결

### 일반적인 오류

1. **404 Not Found**: API 엔드포인트 경로 확인
2. **500 Internal Server Error**: 서버 로그 확인
3. **400 Bad Request**: 요청 본문 형식 확인
4. **401 Unauthorized**: 인증 설정 확인

### 디버깅 팁

1. Postman의 Console에서 요청/응답 로그 확인
2. 서버 로그에서 상세한 오류 메시지 확인
3. 데이터베이스 연결 상태 확인
4. 외부 API (OpenAI, YouTube) 연결 상태 확인

## 📚 추가 리소스

- [NestJS 공식 문서](https://docs.nestjs.com/)
- [Postman 공식 문서](https://learning.postman.com/)
- [YouTube Data API 문서](https://developers.google.com/youtube/v3)
- [OpenAI API 문서](https://platform.openai.com/docs) 