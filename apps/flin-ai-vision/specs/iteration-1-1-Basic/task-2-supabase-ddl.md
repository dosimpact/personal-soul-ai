# Supabase DDL  (✅)

- [Supabase DDL  (✅)](#supabase-ddl--)
  - [Requirement](#requirement)
  - [typescript codegen](#typescript-codegen)


## Requirement  

테이블 정의 
- 폴더 : lib/db/migrations  
- 파일 : 001.sql, 002.sql, 003.sql
- 테이블 : profiles, chat, message, vote, ai_agent

RLS 설정  

```
-- chat 테이블
1. Enable users to view their own data only
   - SELECT: 사용자가 자신의 데이터만 볼 수 있도록 허용

2. Users can insert their own chat.
   - INSERT: 인증된 사용자가 자신의 채팅을 삽입할 수 있도록 허용

3. Users can update own chat.
   - UPDATE: 사용자가 자신의 채팅을 업데이트할 수 있도록 허용

-- message 테이블
1. Enable select for authenticated users only
   - SELECT: 인증된 사용자만 선택할 수 있도록 허용

2. Enable insert for authenticated users only
   - INSERT: 인증된 사용자만 삽입할 수 있도록 허용

3. Enable update for authenticated users only
   - UPDATE: 인증된 사용자만 업데이트할 수 있도록 허용

-- vote 테이블
1. Enable select for authenticated users only
   - SELECT: 인증된 사용자만 선택할 수 있도록 허용

2. Enable insert for authenticated users only
   - INSERT: 인증된 사용자만 삽입할 수 있도록 허용

3. Enable update for authenticated users only
   - UPDATE: 인증된 사용자만 업데이트할 수 있도록 허용

-- ai_agent 테이블
1. Enable read access for all users
   - SELECT: 모든 사용자가 읽을 수 있도록 허용

2. Enable insert for authenticated users only
   - INSERT: 인증된 사용자만 삽입할 수 있도록 허용

3. Enable update for authenticated users only
   - UPDATE: 인증된 사용자만 업데이트할 수 있도록 허용
```

## typescript codegen

```
npx supabase login
npx supabase gen types typescript --project-id inicpwdcpxuxfhglrcyy --schema public > lib/db/types/supabase.ts
>script 등록
```