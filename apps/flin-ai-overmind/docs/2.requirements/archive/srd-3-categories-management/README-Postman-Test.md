# 카테고리 관리 API Postman 테스트 가이드

## 개요

이 문서는 카테고리 관리 API의 Postman 테스트 방법을 설명합니다.

## 사전 준비

### 1. Postman 설치
- [Postman 다운로드](https://www.postman.com/downloads/)
- Postman 계정 생성 (선택사항)

### 2. 컬렉션 import
1. Postman 실행
2. `Import` 버튼 클릭
3. `Categories-Management-API.postman_collection.json` 파일 선택
4. 컬렉션이 성공적으로 import되었는지 확인

### 3. 환경 설정
1. `baseUrl` 변수 설정:
   - 개발 환경: `http://localhost:3000`
   - 스테이징 환경: `https://staging-api.example.com`
   - 운영 환경: `https://api.example.com`

## API 테스트

### 1. 모든 활성화된 카테고리 조회

**엔드포인트**: `GET /categories`

**테스트 단계**:
1. Postman에서 `1. 모든 활성화된 카테고리 조회` 요청 선택
2. `Send` 버튼 클릭
3. 응답 확인:
   - Status Code: 200
   - Response Body에 카테고리 목록 포함
   - `success: true`
   - `data` 배열에 카테고리 객체들
   - `total` 필드가 실제 데이터 개수와 일치

**예상 응답**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "level_1": "기술",
      "level_2": "프로그래밍",
      "level_3": "JavaScript",
      "description": "JavaScript 관련 콘텐츠",
      "keywords": ["javascript", "js", "프론트엔드"],
      "is_active": true,
      "version": 1,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "message": "모든 활성화된 카테고리 조회가 완료되었습니다",
  "total": 1
}
```

### 2. Level2 카테고리 조회

**엔드포인트**: `GET /categories/level2?level1={level1}`

**테스트 단계**:
1. Postman에서 `2. Level2 카테고리 조회` 요청 선택
2. Query Parameters 확인:
   - `level1`: "기술" (기본값)
3. `Send` 버튼 클릭
4. 응답 확인:
   - Status Code: 200
   - `data` 배열의 모든 항목이 `level_1: "기술"`을 가짐
   - `level_2`가 null이 아닌 값
   - `level_3`는 null일 수 있음

**다양한 테스트 케이스**:
- 존재하는 level1: "기술", "교육", "엔터테인먼트"
- 존재하지 않는 level1: "존재하지않는카테고리" (빈 배열 반환)

### 3. Level3 카테고리 조회

**엔드포인트**: `GET /categories/level3?level2={level2}`

**테스트 단계**:
1. Postman에서 `3. Level3 카테고리 조회` 요청 선택
2. Query Parameters 확인:
   - `level2`: "프로그래밍" (기본값)
3. `Send` 버튼 클릭
4. 응답 확인:
   - Status Code: 200
   - `data` 배열의 모든 항목이 `level_2: "프로그래밍"`을 가짐
   - `level_3`가 null이 아닌 값

**다양한 테스트 케이스**:
- 존재하는 level2: "프로그래밍", "데이터베이스", "게임"
- 존재하지 않는 level2: "존재하지않는카테고리" (빈 배열 반환)

## 자동화된 테스트

### Pre-request Script
각 요청 실행 전에 다음 정보가 콘솔에 출력됩니다:
- Request URL
- Request Method

### Test Script
각 응답에 대해 다음 테스트가 자동으로 실행됩니다:

1. **Status Code 검증**
   - 응답 상태 코드가 200인지 확인

2. **응답 구조 검증**
   - `success` 필드 존재 확인
   - `data` 필드 존재 확인
   - `message` 필드 존재 확인
   - `total` 필드 존재 확인

3. **데이터 타입 검증**
   - `data`가 배열인지 확인
   - `total`이 실제 데이터 개수와 일치하는지 확인

## 테스트 시나리오

### 시나리오 1: 기본 카테고리 조회
1. 모든 활성화된 카테고리 조회
2. 결과에서 level1 카테고리 확인
3. 특정 level1으로 level2 카테고리 조회
4. 특정 level2로 level3 카테고리 조회

### 시나리오 2: 빈 결과 테스트
1. 존재하지 않는 level1으로 level2 조회
2. 존재하지 않는 level2로 level3 조회
3. 빈 배열이 반환되는지 확인

### 시나리오 3: 성능 테스트
1. 각 API 호출 시간 측정
2. 응답 시간이 1초 이내인지 확인
3. 대용량 데이터에서의 성능 확인

## 문제 해결

### 일반적인 문제들

#### 1. Connection Error
- **증상**: "Could not get any response"
- **해결방법**:
  - 서버가 실행 중인지 확인
  - `baseUrl` 변수가 올바른지 확인
  - 방화벽 설정 확인

#### 2. 404 Not Found
- **증상**: "404 Not Found" 응답
- **해결방법**:
  - API 엔드포인트 경로 확인
  - 서버의 라우팅 설정 확인

#### 3. 500 Internal Server Error
- **증상**: "500 Internal Server Error" 응답
- **해결방법**:
  - 서버 로그 확인
  - 데이터베이스 연결 상태 확인
  - 환경 변수 설정 확인

### 디버깅 팁

1. **Postman Console 사용**
   - View > Show Postman Console
   - 요청/응답 로그 확인

2. **Response Headers 확인**
   - Content-Type이 application/json인지 확인
   - CORS 헤더 확인

3. **Request Body 확인**
   - 요청 파라미터가 올바른지 확인
   - Content-Type 헤더 확인

## 성능 모니터링

### 응답 시간 측정
- Postman의 Response Time 확인
- 1초 이내 응답 시간 목표

### 메모리 사용량
- 대용량 데이터 조회 시 메모리 사용량 모니터링
- 페이지네이션 필요성 검토

## 보안 테스트

### 인증 테스트
- 현재는 인증 없이 접근 가능
- 향후 인증 추가 시 테스트 필요

### 입력 검증 테스트
- SQL Injection 방지 확인
- XSS 방지 확인
- 특수 문자 처리 확인

## 문서 업데이트

이 가이드는 API 변경사항에 따라 지속적으로 업데이트됩니다.

**최종 업데이트**: 2024-12-19  
**버전**: 1.0 