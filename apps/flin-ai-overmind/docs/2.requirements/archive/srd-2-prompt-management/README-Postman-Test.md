# 프롬프트 관리 API - Postman 테스트 가이드

## 개요
이 문서는 프롬프트 관리 모듈의 API를 Postman으로 테스트하는 방법을 설명합니다.

## Postman 컬렉션 파일
- **파일명**: `Prompt-Management-API.postman_collection.json`
- **위치**: `docs/3.requirements/srd-2-prompt-management/`

## 환경 설정

### 1. Postman에서 컬렉션 import
1. Postman을 실행합니다.
2. **Import** 버튼을 클릭합니다.
3. `Prompt-Management-API.postman_collection.json` 파일을 선택합니다.
4. 컬렉션이 성공적으로 import됩니다.

### 2. 환경 변수 설정
컬렉션에는 다음 환경 변수가 포함되어 있습니다:
- `baseUrl`: API 서버의 기본 URL (기본값: `http://localhost:3000`)

필요에 따라 환경 변수를 수정할 수 있습니다.

## API 엔드포인트

### 1. 프롬프트 조회

#### 모든 프롬프트 조회
- **메서드**: `GET`
- **URL**: `{{baseUrl}}/prompt-management`
- **설명**: 모든 프롬프트 버전을 조회합니다.

#### 특정 버전으로 필터링 조회
- **메서드**: `GET`
- **URL**: `{{baseUrl}}/prompt-management?prompt_version=v1.0`
- **설명**: 특정 프롬프트 버전으로 필터링하여 조회합니다.

### 2. 프롬프트 저장/업데이트 (Upsert)

#### POST - 프롬프트 Upsert
- **메서드**: `POST`
- **URL**: `{{baseUrl}}/prompt-management`
- **설명**: POST 메서드로 프롬프트를 저장하거나 업데이트합니다.

#### PUT - 프롬프트 Upsert
- **메서드**: `PUT`
- **URL**: `{{baseUrl}}/prompt-management/upsert`
- **설명**: PUT 메서드로 프롬프트를 저장하거나 업데이트합니다.

## 테스트 시나리오

### 시나리오 1: 새 프롬프트 생성
1. **새 프롬프트 생성 테스트** 요청을 실행합니다.
2. 응답에서 `201 Created` 상태 코드를 확인합니다.
3. 응답 본문에서 생성된 프롬프트 정보를 확인합니다.

### 시나리오 2: 기존 프롬프트 업데이트
1. **기존 프롬프트 업데이트 테스트** 요청을 실행합니다.
2. 응답에서 `200 OK` 상태 코드를 확인합니다.
3. 응답 본문에서 업데이트된 프롬프트 정보를 확인합니다.

### 시나리오 3: 업데이트 확인
1. **업데이트 후 조회 테스트** 요청을 실행합니다.
2. 응답에서 업데이트된 내용이 반영되었는지 확인합니다.

## 요청 본문 예시

### 프롬프트 생성/업데이트 요청
```json
{
  "prompt_version": "v1.0",
  "summary_3line_system_prompt": "YouTube 동영상을 3줄로 요약해주세요. 핵심 내용만 간결하게 정리해주세요.",
  "summary_general_system_prompt": "YouTube 동영상의 주요 내용을 요약해주세요. 전체적인 맥락을 유지하면서 중요한 포인트들을 포함해주세요.",
  "summary_article_system_prompt": "아티클 형태로 YouTube 동영상을 요약해주세요. 제목, 소제목, 본문 구조로 정리해주세요.",
  "summary_qna_system_prompt": "YouTube 동영상 내용을 Q&A 형태로 정리해주세요. 주요 질문과 답변으로 구성해주세요."
}
```

## 응답 예시

### 성공 응답 (생성)
```json
{
  "id": 1,
  "version": 1,
  "created_at": "2024-12-19T10:00:00.000Z",
  "updated_at": "2024-12-19T10:00:00.000Z",
  "prompt_version": "v1.0",
  "summary_3line_system_prompt": "YouTube 동영상을 3줄로 요약해주세요...",
  "summary_general_system_prompt": "YouTube 동영상의 주요 내용을 요약해주세요...",
  "summary_article_system_prompt": "아티클 형태로 YouTube 동영상을 요약해주세요...",
  "summary_qna_system_prompt": "YouTube 동영상 내용을 Q&A 형태로 정리해주세요..."
}
```

### 성공 응답 (업데이트)
```json
{
  "id": 1,
  "version": 2,
  "created_at": "2024-12-19T10:00:00.000Z",
  "updated_at": "2024-12-19T11:00:00.000Z",
  "prompt_version": "v1.0",
  "summary_3line_system_prompt": "업데이트된 3줄 요약 프롬프트...",
  "summary_general_system_prompt": "업데이트된 일반 요약 프롬프트...",
  "summary_article_system_prompt": "아티클 형태로 YouTube 동영상을 요약해주세요...",
  "summary_qna_system_prompt": "YouTube 동영상 내용을 Q&A 형태로 정리해주세요..."
}
```

## 주의사항

1. **서버 실행**: API 테스트 전에 서버가 실행 중인지 확인하세요.
2. **데이터베이스**: 테스트 전에 데이터베이스가 설정되어 있는지 확인하세요.
3. **프롬프트 버전**: `prompt_version`은 필수 필드입니다.
4. **Upsert 동작**: 동일한 `prompt_version`으로 요청하면 기존 데이터가 업데이트됩니다.

## 문제 해결

### 일반적인 오류
- **404 Not Found**: 서버가 실행되지 않았거나 URL이 잘못되었습니다.
- **400 Bad Request**: 요청 본문의 JSON 형식이 잘못되었습니다.
- **500 Internal Server Error**: 서버 내부 오류가 발생했습니다.

### 디버깅 팁
1. 서버 로그를 확인하세요.
2. 요청 본문의 JSON 형식을 검증하세요.
3. 환경 변수 `baseUrl`이 올바르게 설정되었는지 확인하세요. 