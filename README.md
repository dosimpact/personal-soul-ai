<div align="center">

# Welcome Flin AI 👏

## ReactJS 웹 클라이언트 (flin-ai-vision)

<!-- ![IMG](https://via.placeholder.com/800x400?text=Flin+AI+Vision+Landing) -->

> Flin AI 서비스의 프론트엔드 및 인터페이스를 담당하는 레포지토리입니다.

[![Badge](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=React&logoColor=black)](#)
[![Badge](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=TypeScript&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=Supabase&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/Tailwind--CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/Zustand-443E38?style=for-the-badge&logo=react&logoColor=white)](#)

</div>

<!-- COMMON-SECTION ABOUT THE PROJECT -->

## Flin AI 프로젝트 소개

> AI를 활용한 유튜브 콘텐츠 자동 수집, 요약 및 멀티 플랫폼 퍼블리싱 자동화 솔루션

<br/>
<!-- <img src="./docs/img/landing.gif"> -->

"콘텐츠의 바다에서 지식을 건져 올리다"  
대량의 유튜브 콘텐츠를 AI가 분석하고 요약하여 지식 자산으로 전환합니다.  
단순한 요약을 넘어 Notion, Ghost, Thread 등 사용자가 원하는 플랫폼으로 자동 발행하는 파이프라인을 제공합니다.

<br/>

## 핵심 기능 개요

- [x] 유튜브 콘텐츠 자동 수집 (Collector)
  - [x] 채널 소스 기반 영상 자동 트래킹
  - [x] 영상 자막(Transcript) 및 메타데이터 정밀 추출
- [x] 지능형 AI 요약 (Summarizer V2)
  - [x] OpenAI v4o 기반의 문맥 중심 요약
  - [x] 핵심 인사이트 및 액션 아이템 자동 추출
  - [x] 템플릿화된 요약 결과물 생성
- [x] 멀티 플랫폼 퍼블리싱 (Publisher)
  - [x] Notion 데이터베이스 자동 동기화
  - [x] Ghost 블로그 자동 포스팅
  - [x] SNS(Thread 등) 콘텐츠 자동 변환 및 발행
- [x] 시맨틱 지식 검색 (Vector DB)
  - [x] Qdrant 기반 벡터 인덱싱
  - [x] 자연어 기반의 유사도 콘텐츠 검색

<br/>

## 주요 기능

- 콘텐츠 `수집 엔진` : 유튜브 채널 정보를 기반으로 신규 영상을 실시간으로 감지하고 수집
- AI `요약 워크플로우` : 수집된 원본 데이터를 정교한 프롬프트를 통해 고품질의 콘텐츠로 재가공
- 미디어 `임베딩 & 검색` : 텍스트 데이터를 벡터화하여 Qdrant에 저장, 의미 기반의 검색 제공
- 자동 `발행 시스템` : 가공된 콘텐츠를 Ghost, Notion, Thread 등 외부 서비스 API를 통해 자동 전송
- 프롬프트 `관리 도구` : AI 요약 품질을 결정하는 프롬프트를 체계적으로 관리하고 테스트

<br/>

## Flin AI 주요 기술 과제

- [ TypeScript ] Monorepo(`Turbo`) 기반의 풀스택 아키텍처 및 공통 패키지(Logger, UI) 공유
- [ Next.js 15 ] `App Router` 및 `Turbopack`을 활용한 고성능 웹 클라이언트 구현
- [ NestJS 11 ] 비즈니스 로직의 모듈화와 효율적인 의존성 주입(DI) 패턴 적용
- [ BullMQ ] 고부하 데이터 수집 및 AI 처리 작업을 위한 `Redis 메시지 큐` 기반의 분산 처리
- [ AI SDK ] `OpenAI` 및 Vercel AI SDK를 활용한 유연한 LLM 연동 레이어 구축
- [ Vector DB ] `Qdrant`와의 연동을 통한 대규모 텍스트 데이터의 시맨틱 인덱싱 최적화
- [ DB Sync ] `TypeORM`과 PostgreSQL을 활용한 안정적인 데이터 영속성 관리
- [ CI/CD ] `Docker` 및 `Docker-Compose` 기반의 컨테이너화된 운영 환경 구축

<br/>

<div align="center">

# Welcome Flin AI 👏

## NestJS 비즈니스 서버 (flin-ai-overmind)

<!-- ![IMG](https://via.placeholder.com/800x400?text=Flin+AI+Overmind+Architecture) -->

> Flin AI의 데이터 수집, 가공 및 연동을 담당하는 핵심 비즈니스 서버입니다.

[![Badge](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=PostgreSQL&logoColor=white)](#)
[![Badge](https://img.shields.io/badge/Qdrant-FF4B4B?style=for-the-badge&logo=qdrant&logoColor=white)](#)

</div>

<!-- INDIVIDUAL-SECTION ABOUT THE PROJECT -->

## 주요 기술 스택 (flin-ai-overmind)

- **Framework**: NestJS (v11)
- **Database**: PostgreSQL (TypeORM), Redis (BullMQ/Cache)
- **Vector Search**: Qdrant
- **AI Integration**: OpenAI SDK, Vercel AI SDK
- **External APIs**: YouTube Data API, Notion API, Ghost Admin API
- **Deployment**: Docker, Docker-compose

<br/>

## 커밋 규칙

| 규칙     | 설명                                 |
| -------- | ------------------------------------ |
| feat     | 새로운 기능에 대한 커밋              |
| fix      | 버그 수정에 대한 커밋                |
| build    | 빌드 관련 파일 수정에 대한 커밋      |
| chore    | 그 외 자잘한 수정에 대한 커밋        |
| ci       | CI관련 설정 수정에 대한 커밋         |
| docs     | 문서 수정에 대한 커밋                |
| style    | 코드 스타일 혹은 포맷 등에 관한 커밋 |
| refactor | 코드 리팩토링에 대한 커밋            |
| test     | 테스트 코드 수정에 대한 커밋         |

### 이슈 Label 규칙

| 접두어 | 내용         |
| ------ | ------------ |
| type   | todo💚       |
| type   | feature🎉    |
| type   | docs📄       |
| type   | QA🍶         |
| type   | bug🐞        |
| type   | discussion🔥 |
| type   | refactor🧬   |

## Contact

김도영 Kim Do Young - ypd03008@gmail.com