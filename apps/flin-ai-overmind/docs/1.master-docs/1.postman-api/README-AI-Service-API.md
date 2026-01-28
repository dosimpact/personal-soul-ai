# AI Service API 테스트 가이드

## 개요

이 문서는 YouTube Script Downloader의 AI 서비스 API를 테스트하기 위한 Postman 컬렉션 사용법을 설명합니다.

## 파일 위치

- **Postman 컬렉션**: `docs/4.postman-api/postman-api.json`
- **이 README**: `docs/4.postman-api/README-AI-Service-API.md`

## 설치 및 설정

### 1. Postman에서 컬렉션 가져오기

1. Postman을 열고 "Import" 버튼을 클릭합니다.
2. `postman-api.json` 파일을 선택하여 가져옵니다.
3. 컬렉션이 성공적으로 추가되었는지 확인합니다.

### 2. 환경 변수 설정

컬렉션을 가져온 후 환경 변수를 설정해야 합니다:

1. Postman에서 "Environments" 탭을 클릭합니다.
2. "Add" 버튼을 클릭하여 새 환경을 생성합니다.
3. 환경 이름을 "AI Service Local"로 설정합니다.
4. 다음 변수를 추가합니다:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| baseUrl  | http://localhost:4000 | http://localhost:4000 |

5. 환경을 저장하고 활성화합니다.

## API 엔드포인트

### 1. AI Status (ai-service)

#### Get AI Service Status
- **URL**: `GET {{baseUrl}}/ai-service/status`
- **설명**: OpenAI API 연결 상태를 확인합니다.
- **응답 예시**:
```json
{
  "status": "connected",
  "message": "OpenAI API에 연결되어 있습니다.",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

#### Stream Object Test (SSE)
- **URL**: `GET {{baseUrl}}/ai-service/stream-object-test`
- **설명**: streamObject 기능을 테스트하는 SSE 엔드포인트입니다.
- **특징**: 
  - Server-Sent Events (SSE)를 사용하여 실시간 스트리밍
  - 히어로 캐릭터들을 실시간으로 생성
  - Postman에서는 "Send" 버튼을 클릭한 후 "Console" 탭에서 실시간 응답을 확인할 수 있습니다.

### 2. Qdrant (api/qdrant)

- **GET** `{{baseUrl}}/api/qdrant/health`: Qdrant 연결 상태 확인
- **GET** `{{baseUrl}}/api/qdrant/collections`: 컬렉션 목록 조회
- **POST** `{{baseUrl}}/api/qdrant/search`: 벡터 검색
- **PUT** `{{baseUrl}}/api/qdrant/vectors/:id`: 벡터 업서트
- **DELETE** `{{baseUrl}}/api/qdrant/vectors/:id`: 벡터 삭제
- **POST** `{{baseUrl}}/api/qdrant/embed`: 텍스트 임베딩 생성

요청 본문 예시들은 `postman-api.json`의 각 요청에 포함되어 있습니다.

### 3. Ollama Queue (ollama-queue)

- **POST** `{{baseUrl}}/ollama-queue/generate`: 생성 요청 큐 등록
- **GET** `{{baseUrl}}/ollama-queue/status/:jobId`: 작업 상태 조회
- **GET** `{{baseUrl}}/ollama-queue/queue/status`: 큐 상태 조회
- **POST** `{{baseUrl}}/ollama-queue/queue/clean`: 큐 정리

본문/쿼리 파라미터 예시는 Postman 컬렉션에 포함되어 있습니다.

### 4. Result Management (results)

- **GET** `{{baseUrl}}/results/:jobId`: 특정 작업 결과 조회
- **GET** `{{baseUrl}}/results`: 모든 작업 결과 페이지네이션 조회 (page, limit, status, model)

### 5. Notion Publisher (notion-publisher)

- **GET** `{{baseUrl}}/notion-publisher/get-database-list?notionApiKey=...`
- **POST** `{{baseUrl}}/notion-publisher/create-page`

## 테스트 시나리오

### 1. 기본 연결 테스트
1. "Get AI Service Status" 요청을 실행합니다.
2. 응답에서 `status`가 "connected"인지 확인합니다.
3. 만약 "disconnected"라면 OpenAI API 키가 올바르게 설정되었는지 확인하세요.

### 2. Stream Object 테스트
1. "Stream Object Test (SSE)" 요청을 실행합니다.
2. Postman의 "Console" 탭을 열어 실시간 응답을 확인합니다.
3. 다음과 같은 형태의 응답이 실시간으로 나타나는지 확인합니다:
```
data: {"type":"hero","data":{"name":"Aria Shadowblade","class":"rogue","description":"A mysterious assassin..."},"timestamp":"2024-01-01T12:00:00.000Z"}

data: {"type":"hero","data":{"name":"Thorin Ironfist","class":"warrior","description":"A mighty dwarf warrior..."},"timestamp":"2024-01-01T12:00:01.000Z"}

data: {"type":"completion","message":"스트리밍 객체 생성이 완료되었습니다.","timestamp":"2024-01-01T12:00:02.000Z"}
```

### 3. 요약 생성 테스트
1. "Generate Summary" 요청을 실행합니다.
2. 요청 본문의 `userPrompt`를 원하는 텍스트로 변경해보세요.
3. 응답에서 요약이 올바르게 생성되는지 확인합니다.

### 4. 객체 생성 테스트
1. "Generate Object" 요청을 실행합니다.
2. `schema`를 원하는 구조로 변경해보세요.
3. 응답에서 구조화된 객체가 올바르게 생성되는지 확인합니다.

## 문제 해결

### 1. 연결 오류
- **문제**: `baseUrl`에 연결할 수 없습니다.
- **해결**: 서버가 실행 중인지 확인하고, 포트 번호가 올바른지 확인하세요.

### 2. OpenAI API 오류
- **문제**: "OpenAI API 키가 설정되지 않았습니다" 오류가 발생합니다.
- **해결**: 환경 변수 `OPENAI_API_KEY`가 올바르게 설정되었는지 확인하세요.

### 3. SSE 응답이 보이지 않음
- **문제**: Stream Object Test에서 실시간 응답이 보이지 않습니다.
- **해결**: Postman의 "Console" 탭을 열어 확인하세요. SSE 응답은 일반 응답 탭에서는 보이지 않을 수 있습니다.

## 추가 정보

- **서버 실행**: `pnpm run start:dev` (기본 포트 4000)
- **API 문서**: Swagger UI는 `http://localhost:4000/api`에서 확인할 수 있습니다.
- **로그 확인**: 서버 로그에서 상세한 에러 정보를 확인할 수 있습니다. 