# 1. 이슈
이슈 : Error: Server Functions cannot be called during initial render. This would create a fetch waterfall. Try to use a Server Component to pass data to Client Components instead.


Fetch Waterfall 문제  
- 원인 : initial render 시에는 서버 함수를 호출, 클라이언트 사이드에서 불필요하게 한번 더 패칭이 발생하기 때문이다.  
  - 초기 렌더링에서 서버 액션을 호출하면 안된다.  
- 해결방법
  - 1.SSR 과정에서 제외하도록 dynamic import를 사용

서버 컴포넌트와 클라이언트 컴포넌트 구분 명확히 구분하자.  

문제 상황 : Suspense SSR을 하고 싶지 않은 경우, dynamic import를 사용해야 한다. 
- 이 케이스를 제대로 고려하지 못했었다.    


서버 액션은 데이터의 용도를 오해 했다.  
- 서버 액션(Server Actions)은 클라이언트(사용자 인터페이스)에서 직접 서버 측 코드를 실행하기 위해 사용.  
- 데이터 변경을 처리하는데 특화  

데이터 패칭 방법
- 1.서버 컴포넌트에서 패칭
  - 서버 컴포넌트에서 직접 DB 쿼리 - 권장되는 패턴
  - Router Hander API 호출 - 불필요한 패칭 발생  
  - 서버 액션을 호출하여 패칭 - 서버 액션으로 데이터 패칭하는것이 권장되지 않음.  
- 2.클라이언트 컴포넌트의 초기 패칭 주의  
  - 'fetch waterfall' 문제 발생하지 않도록 조심해야 한다.
    - 이 문제는 서버 컴포넌트에서 호출하고 클라이언트 와서 한번 더 데이터 패칭하는 문제이다. 쓸모없는 데이터 요청과 렌더링 지연을 발생.  
    - 해결 방법 1.RSC 컴포넌트에서 데이터 패칭  
    - 해결 방법 2.아예 SSR false 로 처리해서 client only module 로 처리   
- 3.클라이언트 컴포넌트의 후속 패칭  
  - 3.1 Router Handler API & fetch API로 호출 ( 캐시 기능 )  
  - 3.2 서버 액션 - 사용 가능 ( 캐시 기능 포기 )
    - '더 보기'나 '무한 스크롤' 기능에는 Route Handler나 Server Action을 사용하는 것이 정답  
    - react-query 에서는 ? 3.1 방법을 사용하자.  

```tsx
// components/PostList.client.tsx
'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';

// 1. queryFn은 우리가 만든 Route Handler API를 호출합니다.
const fetchPosts = async ({ pageParam = 1 }) => {
  const { data } = await axios.get(`/api/posts?page=${pageParam}`);
  return data;
};

export function PostList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['posts'], // 쿼리 키
    queryFn: fetchPosts,  // 데이터를 가져올 함수
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // 다음 페이지 번호를 계산하는 로직
      return lastPage.length ? allPages.length + 1 : undefined;
    },
  });

  // ... (JSX 렌더링 로직)
}
```



```tsx
// app/summary/page.tsx (서버 컴포넌트)
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

export default async function SummaryPage() {
  const supabase = await createSupabaseServerClient();
  
  // 직접 DB 쿼리
  const { data } = await supabase
    .from("summary_history")
    .select("*")
    .order("updated_at", { ascending: false });
  
  return (
    <div>
      {data?.map(item => <div key={item.id}>{item.title}</div>)}
    </div>
  );
}
```

질문 ) react-query에서 fetch를 사용하면 캐시를 쓰는건데 react-query의 캐시 기능이랑 겹치잖아?  

- Next.js 데이터 캐시 (fetch) : 서버의 파일 시스템 또는 Edge 네트워크
  - 네트워크 요청 결과 저장. 빌드 시점 또는 요청 시점의 fetch 결과를 재사용하여 DB 부하 감소  
  - 영구적(persisted)이며, revalidate 옵션에 따라 갱신됨  

질문 ) react-query에서 ReactQueryStreamedHydration 기능은 뭐야?  
- ReactQueryStreamedHydration은 서버에서 가져온 데이터를 클라이언트의 React Query 캐시에 자연스럽게 흘려보내주는 다리(Bridge) 역할을 하는 컴포넌트  
- react-query에서의 패치 워터폴
  - RSC에서 데이터 채워서 보내주었어 -> react-query에서는 데이터가 없네? -> 또 데이터 패칭 (따닥 요청)  

1.initialData를 이용한 워터폴 해결법 (안정적인 방법)  

```tsx
// lib/getQueryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { cache } from 'react';

// cache()를 사용해 요청(request) 범위 내에서 동일한 인스턴스를 반환
const getQueryClient = cache(() => new QueryClient());
export default getQueryClient;
---
// app/posts/page.tsx (Server Component)
import getQueryClient from '@/lib/getQueryClient';
import { getPosts } from '@/lib/api'; // 데이터 패칭 함수
import Posts from './Posts'; // Client Component
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';

export default async function PostsPage() {
  const queryClient = getQueryClient();
  
  // 1. 서버에서 데이터를 미리 가져와 캐시에 저장
  await queryClient.prefetchQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  });

  // 2. HydrationBoundary로 감싸서 클라이언트에 캐시 상태 전달
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Posts />
    </HydrationBoundary>
  );
}
```


2.ReactQueryStreamedHydration  



# 보충  

---


네, Next.js의 데이터 패칭 전략을 정확하게 정리하셨습니다. 각 항목을 좀 더 명확하게 다듬고, 특히 `react-query` (현 TanStack Query)와의 연동 부분을 보강하여 설명해 드리겠습니다.

### 1\. 서버 컴포넌트에서 패칭 (초기 데이터)

서버 컴포넌트는 페이지가 사용자에게 보여지기 전, 서버에서 데이터를 가져오는 가장 이상적인 장소입니다.

  * ✅ **DB 직접 쿼리 (권장):** 가장 효율적이고 권장되는 패턴입니다. 서버 컴포넌트는 서버 환경에서 실행되므로, 추가적인 네트워크 요청 없이 데이터베이스나 내부 서비스에 직접 접근할 수 있습니다.
  * ❌ **Route Handler API 호출 (안티패턴):** 서버 컴포넌트 내에서 `fetch('/api/...')`와 같이 자신의 Route Handler를 호출하는 것은 불필요한 네트워크 왕복(roundtrip)을 발생시킵니다. 서버에서 서버 자신에게 HTTP 요청을 보내는 셈이라 매우 비효율적입니다.
  * ❌ **서버 액션 호출 (안티패턴):** 서버 액션은 데이터를 \*\*변경(Mutation)\*\*하는 것이 주된 목적입니다. 초기 데이터 조회(Query)에 사용하는 것은 시맨틱에 맞지 않고, Next.js의 `fetch` 기반 캐싱 기능을 활용할 수 없어 성능상 손해입니다.

-----

### 2\. 클라이언트 컴포넌트의 초기 패칭 주의

클라이언트 컴포넌트가 **초기 렌더링 시** 데이터를 직접 가져오려고 하면 문제가 발생할 수 있습니다.

  * **'패치 워터폴(Fetch Waterfall)' 문제:** 지적하신 대로, 서버에서 렌더링된 컴포넌트가 클라이언트에 도착하자마자 또다시 데이터 패칭을 시작하는 현상입니다. 이는 페이지 로딩을 지연시키고 사용자 경험을 저해하는 주된 원인입니다.

  * **해결 방법 1 (권장):** **부모 서버 컴포넌트(RSC)에서 데이터를 가져와 props로 전달**합니다. 이는 데이터를 클라이언트 컴포넌트에 즉시 제공하여 워터폴을 원천 차단하는 가장 효율적인 Next.js 패턴입니다.

  * **해결 방법 2:** `next/dynamic`을 사용하여 **컴포넌트를 의도적으로 클라이언트에서만 렌더링** (`ssr: false`) 하는 것입니다. 지도가 포함된 컴포넌트처럼 SEO가 중요하지 않고 브라우저 API에 의존적인 경우에 유용합니다.

-----

### 3\. 클라이언트 컴포넌트의 후속 패칭

페이지가 로드된 후, 사용자 상호작용(버튼 클릭, 스크롤 등)에 의해 추가 데이터를 가져오는 경우입니다.

  * **Route Handler (`/api/...`) 사용:** `fetch` API와 함께 사용하는 가장 표준적인 방법입니다. 명확한 API 엔드포인트를 제공하며, `fetch`의 캐싱 기능을 활용할 수 있습니다.
  * **서버 액션 사용:** '더 보기', '무한 스크롤'처럼 특정 UI 액션과 강하게 결합된 경우 매우 편리합니다. API 라우트 파일을 만들 필요 없이 함수 호출만으로 데이터를 가져올 수 있어 코드가 간결해집니다. 다만, `fetch`의 자동 캐싱은 포기해야 합니다.

### 4\. `react-query` (TanStack Query)와의 연동

`react-query`는 **클라이언트 컴포넌트의 후속 패칭**을 관리하는 데 아주 강력한 도구입니다.

`react-query`는 그 자체로 데이터를 가져오는 것이 아니라, 데이터 패칭 로직을 감싸고 **상태 관리(로딩, 에러), 캐싱, 재시도, 데이터 동기화** 등을 자동화해주는 라이브러리입니다.

**`react-query`는 보통 Route Handler와 함께 사용됩니다.**

`useQuery`나 `useInfiniteQuery`의 `queryFn` 내부에서 `fetch`나 `axios`를 사용해 우리가 만든 **Route Handler API를 호출**하는 것이 가장 일반적인 패턴입니다.

```tsx
// components/PostList.client.tsx
'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';

// 1. queryFn은 우리가 만든 Route Handler API를 호출합니다.
const fetchPosts = async ({ pageParam = 1 }) => {
  const { data } = await axios.get(`/api/posts?page=${pageParam}`);
  return data;
};

export function PostList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['posts'], // 쿼리 키
    queryFn: fetchPosts,  // 데이터를 가져올 함수
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      // 다음 페이지 번호를 계산하는 로직
      return lastPage.length ? allPages.length + 1 : undefined;
    },
  });

  // ... (JSX 렌더링 로직)
}
```

**정리:**

  * **초기 데이터:** 서버 컴포넌트가 담당합니다.
  * **후속 데이터 및 상태 관리:** 클라이언트 컴포넌트에서 `react-query`가 담당하며, `react-query`는 **Route Handler**를 호출하여 서버와 통신합니다. 이 조합이 현대적인 Next.js 애플리케이션에서 가장 강력하고 확장성 있는 데이터 패칭 아키텍처입니다.



---

# 환경변수 가이드

## Next.js 환경 변수 이해하기

### 핵심 개념

Next.js에서 환경 변수는 **렌더링 방식**에 따라 다르게 동작합니다.

| 환경 변수 타입 | 접근 위치 | 평가 시점 | 노출 여부 |
|---------------|----------|----------|----------|
| `NEXT_PUBLIC_*` | 서버 + 클라이언트 | **빌드 타임** | ⚠️ 브라우저 노출 |
| 일반 환경 변수 (예: `API_KEY`) | 서버만 (RSC, API, Server Actions) | **런타임** | ✅ 비공개 |

### 중요한 오해 바로잡기

❌ **잘못된 이해:**
```typescript
// process.env를 읽으면 자동으로 Dynamic Rendering이 된다?
const value = process.env.MY_VAR; // ← 이것만으로는 Dynamic 전환 안됨!
```

✅ **올바른 이해:**
```typescript
// Dynamic Functions를 사용해야 Dynamic Rendering으로 전환됨
const cookieStore = await cookies();  // ← 이것이 Dynamic 전환을 유발
const value = process.env.MY_VAR;     // ← Dynamic 상태에서 런타임에 읽힘
```

---

## Static vs Dynamic Rendering 결정 메커니즘

Next.js는 기본적으로 **Static Rendering을 시도**하지만, 다음 조건 중 하나라도 만족하면 **자동으로 Dynamic Rendering**으로 전환됩니다.

### Dynamic Functions (자동으로 Dynamic 전환)

| Dynamic Function | 설명 | 예시 |
|-----------------|------|------|
| `cookies()` | 쿠키 읽기/쓰기 | 인증, 세션 관리 |
| `headers()` | HTTP 헤더 읽기 | User-Agent, Authorization |
| `searchParams` | URL 쿼리 파라미터 (Page props) | 검색, 필터링 |
| `fetch(..., { cache: 'no-store' })` | 캐시 없는 fetch | 실시간 데이터 |
| `fetch(..., { next: { revalidate: 0 } })` | 매 요청 재검증 | 자주 변경되는 데이터 |

### 명시적 제어

```typescript
// 강제로 Dynamic Rendering
export const dynamic = 'force-dynamic';

// 강제로 Static Rendering (주의: Dynamic Function 사용 시 에러 가능)
export const dynamic = 'force-static';
```

---

## 렌더링 시나리오별 환경 변수 동작

### 1️⃣ Static Rendering (기본값)

```typescript
// app/about/page.tsx
export default async function AboutPage() {
  // Dynamic Function 없음
  const apiUrl = process.env.API_URL;
  
  return <div>{apiUrl}</div>;
}
```

- 📦 빌드 타임에 HTML 생성
- 🔒 `process.env.*`는 **빌드 타임에 인라인**됨
- ⚡ 모든 요청에 동일한 HTML 재사용 (매우 빠름)
- ⚠️ Docker 런타임 환경 변수 변경 불가

**빌드 후 결과:**
```javascript
// 코드에서 process.env.API_URL이 실제 값으로 대체됨
const apiUrl = "https://api.example.com";
```

---

### 2️⃣ 자동 Dynamic Rendering

```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const cookieStore = await cookies();  // ✅ Dynamic Function
  const apiKey = process.env.SECRET_API_KEY;
  
  return <div>Dashboard</div>;
}
```

- 🔄 매 요청마다 서버에서 렌더링
- ✅ `process.env.*`는 **런타임에 읽힘**
- ✅ Docker 런타임 환경 변수 변경 가능
- 💡 `cookies()` 때문에 자동으로 Dynamic 전환

---

### 3️⃣ 명시적 Dynamic Rendering

```typescript
// app/admin/layout.tsx
export const dynamic = 'force-dynamic';  // 강제 지정

export default async function AdminLayout({ children }) {
  // Dynamic Function이 없어도 강제로 Dynamic
  const isAdminMode = process.env.IS_ADMIN_MODE === "1";
  
  if (isAdminMode) {
    return <AdminPanel>{children}</AdminPanel>;
  }
  
  return <div>Access Denied</div>;
}
```

- 🔄 매 요청마다 서버에서 렌더링
- ✅ `process.env.*`는 **런타임에 읽힘**
- ✅ Docker 런타임 환경 변수 변경 가능
- 💡 명시적으로 Dynamic을 강제했기 때문

---

### 4️⃣ 클라이언트 컴포넌트

```typescript
// components/Header.tsx
'use client';

export default function Header() {
  // ❌ 일반 환경 변수: undefined
  const secret = process.env.SECRET_KEY;  // undefined
  
  // ✅ NEXT_PUBLIC_: 빌드 타임에 인라인됨
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;  // 작동함 (빌드타임 값)
  
  return <header>{apiUrl}</header>;
}
```

- ❌ 일반 `process.env.*` 접근 불가
- ✅ `NEXT_PUBLIC_*`만 접근 가능 (빌드 타임에 인라인)
- ⚠️ 브라우저에 노출되므로 **민감한 정보 사용 금지**
- ⚠️ Docker 런타임 환경 변수 변경 불가

---

## 실전 패턴 및 권장사항

### ✅ 권장 패턴

#### 1. RSC에서 환경 변수 읽고 props로 전달
```typescript
// app/page.tsx (Server Component)
export default async function HomePage() {
  const apiUrl = process.env.API_URL;
  
  return <ClientComponent apiUrl={apiUrl} />;
}

// components/ClientComponent.tsx
'use client';
export default function ClientComponent({ apiUrl }: { apiUrl: string }) {
  return <div>{apiUrl}</div>;
}
```

#### 2. Server Actions에서 환경 변수 사용
```typescript
// actions/data.action.ts
'use server';

export async function fetchData() {
  const apiKey = process.env.SECRET_API_KEY;  // ✅ 항상 런타임
  
  const response = await fetch('https://api.example.com/data', {
    headers: { 'Authorization': `Bearer ${apiKey}` }
  });
  
  return response.json();
}
```

#### 3. API Routes에서 환경 변수 사용
```typescript
// app/api/users/route.ts
export async function GET() {
  const dbUrl = process.env.DATABASE_URL;  // ✅ 항상 런타임
  
  // DB 쿼리...
  
  return Response.json({ users: [] });
}
```

---

### ❌ 안티 패턴

#### 1. 클라이언트에서 민감한 정보 노출
```typescript
// ❌ 잘못된 예시
'use client';

export default function BadComponent() {
  // 이렇게 하면 빌드 시 코드에 박혀서 브라우저에 노출됨!
  const apiKey = process.env.NEXT_PUBLIC_SECRET_KEY;  // ⚠️ 위험!
}
```

#### 2. Dynamic Function 없이 런타임 환경 변수 기대
```typescript
// ❌ 잘못된 예시
export default async function Page() {
  // Dynamic Function 없음 → Static Rendering
  // 빌드 타임에 값이 박힘
  const config = process.env.RUNTIME_CONFIG;  // ⚠️ 런타임 변경 불가
  
  return <div>{config}</div>;
}

// ✅ 올바른 수정
export const dynamic = 'force-dynamic';  // 추가!

export default async function Page() {
  const config = process.env.RUNTIME_CONFIG;  // ✅ 런타임에 읽힘
  return <div>{config}</div>;
}
```

---

## Docker 배포 시 주의사항

### 문제 상황
```dockerfile
# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm run build  # ← 이 시점에 환경 변수가 인라인됨!
CMD ["npm", "start"]
```

```yaml
# docker-compose.yaml
services:
  app:
    environment:
      - API_KEY=my-secret-key  # ← Static Rendering된 페이지에는 반영 안됨!
```

### 해결 방법

#### Option 1: 빌드 타임에 ARG 사용
```dockerfile
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build
```

#### Option 2: Dynamic Rendering 사용
```typescript
// 런타임 환경 변수가 필요한 페이지
export const dynamic = 'force-dynamic';

export default async function Page() {
  const apiKey = process.env.API_KEY;  // ✅ Docker 런타임 변수 사용 가능
  return <div>...</div>;
}
```

#### Option 3: cookies() 등 Dynamic Function 활용
```typescript
// Dynamic Function 사용으로 자동 Dynamic 전환
export default async function Page() {
  const cookieStore = await cookies();  // ✅ 자동으로 Dynamic
  const apiKey = process.env.API_KEY;   // ✅ 런타임에 읽힘
  return <div>...</div>;
}
```

---

## 디버깅 팁

### 빌드 로그 확인
```bash
npm run build
```

출력 예시:
```
Routes:
○ Static   /about              # Static Rendering
λ Dynamic  /dashboard          # Dynamic Rendering (자동)
λ Dynamic  /admin (force)      # Dynamic Rendering (강제)
```

- `○ Static`: 빌드 타임에 HTML 생성 → 환경 변수 빌드타임 평가
- `λ Dynamic`: 매 요청마다 렌더링 → 환경 변수 런타임 평가

### 실행 시 확인
```typescript
// 개발 중 디버깅
export default async function Page() {
  console.log('Environment:', process.env.NODE_ENV);
  console.log('API Key:', process.env.API_KEY);
  
  return <div>Check server logs</div>;
}
```

---

## 요약 체크리스트

- [ ] 민감한 정보는 `NEXT_PUBLIC_*` 사용하지 않기
- [ ] 클라이언트 컴포넌트에서 서버 환경 변수 접근 시도하지 않기
- [ ] Docker 런타임 환경 변수가 필요하면 Dynamic Rendering 확인
- [ ] 빌드 로그에서 Static/Dynamic 확인하기
- [ ] `cookies()`, `headers()` 사용 시 자동 Dynamic 전환 인지하기
- [ ] `export const dynamic = 'force-dynamic'`으로 명시적 제어 고려


*next.config.mjs 에서 환경변수 설정은 과거에 쓰던 방식이다.  


# 레아이웃 리디자인

## 높이 설정하기

1.100vh (Viewport Height) (h-screen)  
- vh는 뷰포트(Viewport), 즉 현재 브라우저의 화면 크기를 기준.  
- 모바일 환경에서 브라우저의 주소 표시줄이나 툴바때문에 스크롤 발생 가능 (브라우저마다 다름).    
- dvh는 vh의 모바일 문제를 해결하기 위해 도입된 최신 CSS 단위  

질문) body 태그에 height 100% 는 100dvh와 같은 효과다. 왜냐면 body는 곧 스크린 크기이므로  
- No,
질문) html 태그에 height 100% 는 100dvh와 같은 효과다. 왜냐면 html는 곧 스크린 크기이므로  
- No,
- 그럼 최초의 컨테이너의 뷰포트를 모두 차지하는 높이를 가질려면 100% 가 아니라 100vh 써야하네
- Yes  

## Scale 변형 (크기 조정)

### 핵심 개념

Tailwind CSS의 `scale` 유틸리티는 CSS `transform: scale()` 속성을 간편하게 사용할 수 있게 해주는 클래스입니다.

- **기본 scale 클래스**: 요소의 전체 크기를 조정 (X축과 Y축 동시)
- **scale-x, scale-y**: 개별 축 제어 가능
- **변형 원점(transform-origin)**: 기본값은 `center` (50% 50%)

### 기본 사용법

```tsx
// 기본 scale 클래스들
<div className="scale-0">    // 크기 0 (완전히 축소)
<div className="scale-50">   // 크기 50% (축소)
<div className="scale-75">   // 크기 75% (축소)
<div className="scale-90">   // 크기 90% (약간 축소)
<div className="scale-95">   // 크기 95% (미세 축소)
<div className="scale-100">  // 크기 100% (원본 크기, 기본값)
<div className="scale-105">  // 크기 105% (약간 확대)
<div className="scale-110">  // 크기 110% (확대)
<div className="scale-125">  // 크기 125% (확대)
<div className="scale-150">  // 크기 150% (확대)
```

### 개별 축 제어

```tsx
// X축만 조정 (가로)
<div className="scale-x-50">   // 가로 50%
<div className="scale-x-100">  // 가로 100% (원본)
<div className="scale-x-150">  // 가로 150%

// Y축만 조정 (세로)
<div className="scale-y-50">   // 세로 50%
<div className="scale-y-100"> // 세로 100% (원본)
<div className="scale-y-150">  // 세로 150%

// 조합 사용
<div className="scale-x-75 scale-y-125">  // 가로 75%, 세로 125%
```

### 커스텀 값 사용

```tsx
// 임의의 값 사용 (대괄호 표기법)
<div className="scale-[0.67]">   // 67% 크기
<div className="scale-[1.5]">    // 150% 크기
<div className="scale-[2.5]">    // 250% 크기

// 실전 예시: 모바일에서 로고 크기 조정
<div className="scale-[0.67] md:scale-100">
  <FlinLogo size={60} />
</div>
```

### 상태 변형과 함께 사용

```tsx
// 호버 시 확대 효과
<button className="scale-100 hover:scale-105 transition-transform">
  Click me
</button>

// 포커스 시 확대
<input className="scale-100 focus:scale-105 transition-transform" />

// 활성 상태
<button className="active:scale-95 hover:scale-110 transition-transform">
  Button
</button>
```

### 반응형 사용

```tsx
// 모바일에서 축소, 데스크톱에서 원본 크기
<div className="scale-75 md:scale-100">
  Content
</div>

// 브레이크포인트별 다른 크기
<div className="scale-50 sm:scale-75 md:scale-100 lg:scale-110">
  Responsive Content
</div>
```

### Transform Origin 조정

scale의 기준점을 변경하려면 `origin-*` 클래스와 함께 사용:

```tsx
// 왼쪽 상단 기준
<div className="origin-top-left scale-50">
  Content
</div>

// 오른쪽 하단 기준
<div className="origin-bottom-right scale-150">
  Content
</div>

// 중심 기준 (기본값)
<div className="origin-center scale-75">
  Content
</div>
```

### 실제 사용 예시

#### 1. 모바일 반응형 로고 크기 조정
```tsx
// 컴포넌트의 size prop을 변경하지 않고도 scale로 크기 조정
<div className="scale-[0.67] md:scale-100">
  <FlinLogo size={60} />
</div>
// 모바일: 60px * 0.67 = 약 40px
// 데스크톱: 60px * 1.0 = 60px
```

#### 2. 인터랙티브 카드
```tsx
<div className="scale-100 hover:scale-105 active:scale-95 transition-transform duration-200">
  <Card />
</div>
```

#### 3. 로딩 애니메이션
```tsx
<div className="animate-pulse scale-100 hover:scale-110">
  Loading...
</div>
```

### 주의사항

1. **레이아웃에 영향 없음**: `scale`은 `transform` 속성을 사용하므로 **레이아웃에 영향을 주지 않습니다**. 요소의 원본 크기(공간)는 그대로 유지되고, 시각적으로만 크기가 조정됩니다.

```tsx
// ❌ 잘못된 이해: scale이 레이아웃을 변경한다
<div className="scale-50">  // 여전히 원본 크기의 공간을 차지함!

// ✅ 올바른 이해: scale은 시각적 변형만
<div className="w-10 h-10 scale-50">  
  {/* 원본: 40px 공간 차지, 시각적: 20px로 보임 */}
</div>
```

2. **width/height와의 차이**: 
   - `w-*`, `h-*`: 실제 레이아웃 크기 변경
   - `scale-*`: 시각적 크기만 변경 (레이아웃 유지)

3. **성능**: `transform` 속성은 GPU 가속을 사용하므로 애니메이션에 적합합니다.

```tsx
// ✅ 권장: GPU 가속으로 부드러운 애니메이션
<div className="scale-100 hover:scale-110 transition-transform">

// ❌ 비권장: 레이아웃 재계산 발생
<div className="w-10 h-10 hover:w-11 hover:h-11 transition-all">
```

### 요약

- `scale-*`: 요소의 전체 크기 조정 (X, Y 동시)
- `scale-x-*`, `scale-y-*`: 개별 축 제어
- `scale-[value]`: 커스텀 값 사용 (0.67, 1.5 등)
- 반응형과 상태 변형(`hover:`, `active:` 등)과 함께 사용 가능
- 레이아웃에는 영향 없음 (시각적 변형만)
- GPU 가속으로 애니메이션에 적합


## Flex 컨테이너 내에서 텍스트 Truncate

- flex-1을 쓰면 min-w-0을 고려해야한다.  


### 핵심 개념

Flex 컨테이너 내에서 텍스트를 truncate할 때는 특별한 주의가 필요합니다. 일반적인 `w-full truncate` 방식은 작동하지 않을 수 있습니다.

### 문제 상황: `w-full inline-block truncate` (작동하지 않음)

```tsx
// ❌ 작동하지 않는 방식
<div className="flex gap-4">
  <span className="shrink-0">Icon</span>
  <a className="w-full inline-block truncate">
    긴 텍스트 내용...
  </a>
</div>
```

**문제점:**
- `w-full`: flex 컨테이너 내에서 부모의 전체 너비를 차지하려 하지만, flex 아이템의 기본 동작과 충돌
- `inline-block`: `display: inline-block`을 설정하는데, `truncate`는 `display: block`과 함께 작동해야 함
- `truncate`: 1줄만 처리 (`white-space: nowrap` 사용)

**결과:** flex 컨테이너 내에서 레이아웃이 깨지고 가로 스크롤이 생길 수 있음

### 해결 방법: `flex-1 min-w-0 line-clamp-*` (작동함)

```tsx
// ✅ 작동하는 방식
<div className="flex gap-4">
  <span className="shrink-0">Icon</span>
  <a className="flex-1 min-w-0 line-clamp-2">
    긴 텍스트 내용...
  </a>
</div>
```

**작동 원리:**
- `flex-1`: flex 컨테이너 내에서 남은 공간을 차지하면서 flex 아이템으로서 제대로 축소됨
- `min-w-0`: flex 아이템의 기본 `min-width: auto`를 오버라이드하여 truncate가 제대로 작동하도록 함
- `line-clamp-2`: 2줄까지 표시하고 그 이후는 말줄임표 표시 (`display: -webkit-box`, `-webkit-line-clamp: 2` 사용)

**결과:** flex 컨테이너 내에서 레이아웃이 안정적으로 유지되고, 지정된 줄 수까지 표시한 후 말줄임표 처리

### 실제 사용 예시

#### VideoTitle 컴포넌트
```tsx
<div className="flex gap-[10px] items-center">
  <span className="shrink-0">Icon</span>
  <a className="flex-1 min-w-0 line-clamp-2 
     text-[14px] md:text-[20px] font-medium hover:underline">
    {children}
  </a>
</div>
```

### 주의사항

1. **`min-w-0`의 중요성**: flex 아이템은 기본적으로 `min-width: auto`를 가지는데, 이는 컨텐츠의 최소 너비를 유지하려고 합니다. `min-w-0`을 추가하지 않으면 truncate가 작동하지 않습니다.

```tsx
// ❌ min-w-0 없이 - 작동하지 않음
<div className="flex">
  <a className="flex-1 truncate">긴 텍스트</a>
</div>

// ✅ min-w-0 추가 - 작동함
<div className="flex">
  <a className="flex-1 min-w-0 truncate">긴 텍스트</a>
</div>
```

2. **`inline-block`과 `line-clamp` 충돌**: `line-clamp`는 `display: -webkit-box`를 사용하는데, `inline-block`이 이를 덮어쓰므로 함께 사용하면 안 됩니다.

```tsx
// ❌ 작동하지 않음
<a className="inline-block line-clamp-2">텍스트</a>

// ✅ 작동함
<a className="block line-clamp-2">텍스트</a>
// 또는 flex 컨테이너 내에서는
<a className="flex-1 min-w-0 line-clamp-2">텍스트</a>
```

3. **`truncate` vs `line-clamp-*`**:
   - `truncate`: 1줄만 표시 (`white-space: nowrap` 사용)
   - `line-clamp-*`: 여러 줄 표시 가능 (`display: -webkit-box` 사용)

### 요약

- Flex 컨테이너 내에서 텍스트 truncate: `flex-1 min-w-0 line-clamp-*` 사용
- `min-w-0`은 필수: flex 아이템의 기본 `min-width: auto`를 오버라이드
- `inline-block`과 `line-clamp`는 함께 사용하지 않기
- `w-full`은 flex 컨테이너 내에서 레이아웃을 깨뜨릴 수 있음
- `truncate`는 1줄만, `line-clamp-*`는 여러 줄 처리 가능


# Sentry 에러 모니터링 설정

## 설치 및 설정 요약

Sentry Next.js SDK를 설치하면 다음과 같은 설정들이 자동으로 추가됩니다.

## 1. 패키지 추가

- `@sentry/nextjs: ^10` - Next.js용 Sentry SDK 패키지가 dependencies에 추가됨

## 2. 설정 파일 생성

### 클라이언트 설정 (`instrumentation-client.ts`)

클라이언트 사이드 에러 모니터링을 위한 설정 파일입니다.

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://30772a82e3dc1e6266322f9692b11722@o4510312420605952.ingest.us.sentry.io/4510312421457920",
  
  // Session Replay 통합 (사용자 세션 녹화)
  integrations: [
    Sentry.replayIntegration(),
  ],
  
  // Performance tracing 샘플링 (100% - 프로덕션에서는 낮춰야 함)
  tracesSampleRate: 1,
  
  // 로그 전송 활성화
  enableLogs: true,
  
  // Session Replay 샘플링 (세션의 10%)
  replaysSessionSampleRate: 0.1,
  
  // 에러 발생 시 Replay 샘플링 (100%)
  replaysOnErrorSampleRate: 1.0,
  
  // 사용자 식별 정보 전송 활성화
  sendDefaultPii: true,
});
```

**주요 설정:**
- **Session Replay**: 사용자 세션을 녹화하여 에러 발생 시 상황 재현 가능
- **Performance Tracing**: 모든 요청의 성능 추적 (현재 100% 샘플링)
- **Logs**: 로그를 Sentry로 전송

### 서버 설정 (`sentry.server.config.ts`)

서버 사이드 에러 모니터링을 위한 설정 파일입니다.

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://30772a82e3dc1e6266322f9692b11722@o4510312420605952.ingest.us.sentry.io/4510312421457920",
  
  // Performance tracing 샘플링
  tracesSampleRate: 1,
  
  // 로그 전송 활성화
  enableLogs: true,
  
  // 사용자 식별 정보 전송 활성화
  sendDefaultPii: true,
});
```

### Edge 설정 (`sentry.edge.config.ts`)

Edge 런타임(middleware, edge routes)을 위한 설정 파일입니다.

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://30772a82e3dc1e6266322f9692b11722@o4510312420605952.ingest.us.sentry.io/4510312421457920",
  
  tracesSampleRate: 1,
  enableLogs: true,
  sendDefaultPii: true,
});
```

### Instrumentation (`instrumentation.ts`)

Next.js instrumentation 설정으로 런타임별 Sentry 설정을 로드합니다.

```typescript
import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
```

## 3. Next.js 설정 수정 (`next.config.mjs`)

`withSentryConfig`로 Next.js 설정을 래핑하여 소스맵 업로드 및 빌드 설정을 추가합니다.

```typescript
import {withSentryConfig} from "@sentry/nextjs";

export default withSentryConfig(withNextIntl(nextConfig), {
  org: "flin-ai",
  project: "javascript-nextjs",
  
  // CI에서만 소스맵 업로드 로그 출력
  silent: !process.env.CI,
  
  // 더 넓은 범위의 소스맵 업로드 (더 나은 스택 트레이스)
  widenClientFileUpload: true,
  
  // Logger 자동 제거 (번들 크기 최적화)
  disableLogger: true,
  
  // Vercel Cron 모니터링 자동 활성화
  automaticVercelMonitors: true,
  
  // Ad-blocker 회피를 위한 라우팅 (주석 처리됨)
  // tunnelRoute: "/monitoring",
});
```

**주요 설정:**
- **소스맵 업로드**: 프로덕션 빌드 시 소스맵을 Sentry에 업로드하여 더 나은 에러 스택 트레이스 제공
- **번들 최적화**: `disableLogger: true`로 Logger 자동 제거
- **Vercel 통합**: Vercel Cron 모니터링 자동 활성화

## 4. 에러 핸들링

### 전역 에러 바운더리 (`app/global-error.tsx`)

앱 전체에서 발생하는 에러를 자동으로 Sentry에 보고합니다.

```typescript
"use client";

import * as Sentry from "@sentry/nextjs";
import NextError from "next/error";
import { useEffect } from "react";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html>
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
```

## 5. 테스트 페이지

Sentry 설정을 테스트하기 위한 예제 페이지가 생성됩니다.

- `app/[locale]/(site)/sentry-example-page/page.tsx` - 클라이언트 에러 테스트 페이지
- `app/api/sentry-example-api/route.ts` - 서버 에러 테스트 API 라우트

## 주요 설정 값 요약

| 설정 | 값 | 설명 |
|------|-----|------|
| **DSN** | `https://30772a82e3dc1e6266322f9692b11722@o4510312420605952.ingest.us.sentry.io/4510312421457920` | Sentry 프로젝트 연결 정보 |
| **Traces Sample Rate** | `1` (100%) | 모든 요청 추적 - **프로덕션에서는 낮춰야 함** |
| **Replay Session Rate** | `0.1` (10%) | 세션의 10% 녹화 |
| **Replay on Error** | `1.0` (100%) | 에러 발생 시 항상 녹화 |
| **Send Default PII** | `true` | 사용자 식별 정보 전송 |

## 주의사항 및 권장사항

### 1. Traces Sample Rate 조정 필요

현재 `tracesSampleRate: 1` (100%)로 설정되어 있어 프로덕션 환경에서 성능에 영향을 줄 수 있습니다. 프로덕션에서는 `0.1` (10%) 또는 `0.2` (20%) 정도로 낮추는 것을 권장합니다.

```typescript
// 프로덕션 설정 권장
tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,
```

### 2. DSN 환경 변수화

보안을 위해 DSN을 환경 변수로 분리하는 것을 권장합니다.

```typescript
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // ...
});
```

### 3. 소스맵 설정

프로덕션 빌드에서 소스맵이 포함되어 있어 디버깅에 유용하지만, 보안을 위해 소스맵 파일은 배포 시 제외하는 것을 권장합니다.

```typescript
// next.config.mjs
productionBrowserSourceMaps: true, // 소스맵 활성화 (디버깅용)
```

### 4. Ad-blocker 회피 (선택 사항)

광고 차단기가 Sentry 요청을 차단할 수 있습니다. 이를 방지하려면 `tunnelRoute` 옵션을 활성화할 수 있지만, 서버 부하와 비용이 증가합니다.

```typescript
// next.config.mjs
tunnelRoute: "/monitoring", // 주석 해제하여 활성화
```

## 사용 예시

### 에러 수동 보고

```typescript
import * as Sentry from "@sentry/nextjs";

try {
  // 코드 실행
} catch (error) {
  Sentry.captureException(error);
  // 또는 커스텀 컨텍스트와 함께
  Sentry.captureException(error, {
    tags: { section: "video-summary" },
    extra: { videoId: "xxx" },
  });
}
```

### 커스텀 이벤트 전송

```typescript
Sentry.captureMessage("사용자 정의 메시지", "info");
```

### 사용자 컨텍스트 설정

```typescript
Sentry.setUser({
  id: user.id,
  email: user.email,
  username: user.name,
});
```

## 요약

- ✅ Sentry SDK 설치 및 자동 설정 완료
- ✅ 클라이언트/서버/Edge 런타임 모두 지원
- ✅ Session Replay 통합 (에러 발생 시 세션 재현 가능)
- ✅ Performance Tracing 활성화
- ✅ 전역 에러 바운더리로 자동 에러 수집
- ⚠️ 프로덕션 환경에서 `tracesSampleRate` 조정 필요
- ⚠️ DSN 환경 변수화 권장



# react-query 서버 사이드 하이드레이션 과정    

방법1
- HydrationBoundary을 이용한 서버 사이드 하이드레이션  
- 전역에 HydrationBoundary을 두지 않는 이유 : 페이지마다 필요한 데이터가 다르므로 전역에 두면 SSR의 의미가 사라진다.  
- 간략한 내부 동작
  - 1.dehydrate : query client 캐시를 직렬화 가능한 객체로 변환 
  - 2.HydrationBoundary props에 직렬화된 객체로 전달, html에 포함되어 클라이언트에 전송된다.  
  - 3.HydrationBoundary는 내부적으로 hydrate를 호출하여 클라이언트의 QueryClient 캐시에 서버 데이터를 병합 한다.  


```ts
import React from "react";
import { getProfile } from "@/actions/flin-ai-supabase/profile/get-profile.action";
import { getMarketing } from "@/actions/flin-ai-supabase/profile/update-marketing.action";
import { getQueryClient } from "@/lib/react-query/get-query-client";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { ProfilePageClient } from "./profile-page-client";

/**
 * Server Component: 데이터를 fetch하고 hydrate
 */
export default async function ProfilePage() {
  const queryClient = getQueryClient();

  // Server Side에서 데이터를 미리 prefetch
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["profile"],
      queryFn: getProfile,
    }),
    queryClient.prefetchQuery({
      queryKey: ["marketing"],
      queryFn: getMarketing,
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProfilePageClient />
    </HydrationBoundary>
  );
}

```

## migration csr only 

상황 : 서버 액션으로 패칭, react-qeury로 가져온다. dynamic import를 사용하여 csr only 컴포넌트로 만든다.
( fetch waterfall 문제 방지  ) 

```ts
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { SidebarGroup } from "@/components/ui/sidebar";

import dynamic from "next/dynamic";
import { FetchErrorBoundaryWithRetry } from "@/components/elements/fetch-error";

// next의 dynamic + import 는 suspense가 포함된 기능이다.
const HistoryList = dynamic(() => import("./history-list"), {
  ssr: false,
});

export function HistoryLoader() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <SidebarGroup className="group-data-[collapsible=icon]:hidden static h-full ">
          <FetchErrorBoundaryWithRetry onRetry={reset}>
            <HistoryList />
          </FetchErrorBoundaryWithRetry>
        </SidebarGroup>
      )}
    </QueryErrorResetBoundary>
  );
}

---
export const useQuerySummaryHistoryInfinite = ({
  pageSize = 10,
}: {
  pageSize?: number;
}) => {
  const query = useSuspenseInfiniteQuery({
    queryKey: ["summary-history", "infinite", pageSize],
    queryFn: ({ pageParam }) =>
      getSummaryHistoryPagination({ page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: (response) => {
      const { page, totalPages } = response?.pagination ?? {};
      return page < totalPages ? page + 1 : undefined;
    },
  });

  return query;
};

---
"use client";

import { useQuerySummaryHistoryInfinite } from "@/lib/react-query/use-queries";
import { useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { SummaryHistoryEntity } from "@/lib/supabase/types/entity";
import { useRouter } from "next/navigation";
import { SidebarGroupLabel } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Loader from "@/components/ui/loader";

const PAGE_SIZE = 20;

function HistoryList() {
  const router = useRouter();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useQuerySummaryHistoryInfinite({ pageSize: PAGE_SIZE });

  if (summaryHistoryList?.length === 0) {
    return null;
  }

  ...
}

export default HistoryList;

```


주의 prefetchInfiniteQuery와 fetchQuery의 차이점 정리:

```
const result = await queryClient.prefetchInfiniteQuery({
      queryKey: ["summary-history", "infinite", PAGE_SIZE],
      queryFn: ({ pageParam }) =>
        getSummaryHistoryPagination({ page: pageParam, pageSize: PAGE_SIZE }),
      initialPageParam: 1,
      getNextPageParam: (response) => {
        const { page, totalPages } = response?.pagination ?? {};
        return page < totalPages ? page + 1 : undefined;
      },
    });

    // const result = await queryClient.fetchQuery({
    //   queryKey: ["summary-history", "infinite", PAGE_SIZE],
    //   queryFn: () =>
    //     getSummaryHistoryPagination({ page: 1, pageSize: PAGE_SIZE }),
    // });


2개 차이점을 모르겠네, 키도 일치시켜야고
```

```
// prefetchInfiniteQuery (Infinite Query 전용) 저장되는 데이터 형식
{
  pages: [
    { data: [...], pagination: {...} },  // 첫 번째 페이지
    // ... 추가 페이지들
  ],
  pageParams: [1, 2, 3, ...]  // 페이지 파라미터 배열
}


// fetchQuery (일반 Query): 저장되는 데이터 형식
{
  data: [...],
  pagination: {...}
}
// 단순 객체 - InfiniteData 형식이 아님!
```

# useAuthModalAutoOpenEffect 개선

## 문제 상황

로그아웃 시 `signOut()` 호출 후 `onAuthStateChange`에서 `SIGNED_OUT` 이벤트가 발생하면서 `user`가 `null`로 변경되고, 이로 인해 로그인 모달이 자동으로 열리는 문제가 발생했습니다.

### 기존 코드의 문제점

```typescript
export const useAuthModalAutoOpenEffect = () => {
  const { openModalIfNotLoggedIn } = useAuthCheckModal();
  const isHydrate = useHydrate();

  const debouncedOpenModalIfNotLoggedIn = React.useMemo(
    () =>
      debounce(() => {
        openModalIfNotLoggedIn();
      }, 1000),
    [openModalIfNotLoggedIn]
  );

  useEffect(() => {
    if (isHydrate) {
      debouncedOpenModalIfNotLoggedIn();
    }
  }, [isHydrate, debouncedOpenModalIfNotLoggedIn]);
};
```

**발견된 문제점:**

1. **메모리 누수**: `useMemo`로 생성된 debounced 함수의 타이머가 cleanup되지 않음
   - 컴포넌트 unmount 시 타이머가 취소되지 않음
   - `openModalIfNotLoggedIn` 변경 시 이전 타이머가 취소되지 않음

2. **의존성 배열 문제**: `debouncedOpenModalIfNotLoggedIn`이 의존성에 포함되어 변경 시 effect가 재실행됨
   - `openModalIfNotLoggedIn` 변경 시마다 새로운 debounced 함수가 생성되어 불필요한 재실행 발생

3. **로그아웃 시 모달 자동 열림**: `user`가 `null`이 되면 `openModalIfNotLoggedIn`이 호출되어 모달이 열림
   - 로그아웃 중(`loading === true`)에는 모달이 열리지 않아야 함

4. **Debounce 사용 목적 불명확**: 1초 지연의 이유가 불명확

## 개선된 코드

```typescript
export const useAuthModalAutoOpenEffect = () => {
  const { openModalIfNotLoggedIn, user, loading } = useAuthCheckModal();
  const isHydrate = useHydrate();

  // useRef로 debounced 함수를 저장하여 안정적인 참조 유지
  const debouncedFnRef = React.useRef<ReturnType<typeof debounce> | null>(null);

  useEffect(() => {
    // debounced 함수 생성 (한 번만)
    if (!debouncedFnRef.current) {
      debouncedFnRef.current = debounce(() => {
        openModalIfNotLoggedIn();
      }, 1000);
    }

    return () => {
      // cleanup: 컴포넌트 unmount 시 타이머 취소
      debouncedFnRef.current?.cancel();
    };
  }, [openModalIfNotLoggedIn]);

  useEffect(() => {
    // 하이드레이션이 완료되고, 로딩이 완료되었으며, 사용자가 없을 때만 모달 열기
    // 로그아웃 중(loading이 true인 경우)에는 모달이 열리지 않도록 함
    if (isHydrate && !loading && !user) {
      debouncedFnRef.current?.();
    } else {
      // 사용자가 있거나 로딩 중이면 취소
      debouncedFnRef.current?.cancel();
    }
  }, [isHydrate, loading, user]);
};
```

## 개선 사항 요약

### 1. 메모리 누수 방지
- `useRef`로 debounced 함수를 저장하여 안정적인 참조 유지
- cleanup 함수에서 타이머 취소로 메모리 누수 방지

### 2. 로그아웃 시 모달 방지
- `loading`과 `user` 상태를 직접 확인
- 로그아웃 중(`loading === true`)에는 모달이 열리지 않음
- 사용자가 있거나 로딩 중이면 debounce 타이머 취소

### 3. 의존성 배열 최적화
- 두 개의 `useEffect`로 관심사 분리
  - 첫 번째: debounced 함수 생성 및 cleanup
  - 두 번째: 실제 모달 열기 로직

### 4. 명확한 조건 체크
```typescript
if (isHydrate && !loading && !user) {
  // 모달 열기
} else {
  // 취소
}
```

## 핵심 학습 포인트

1. **`useRef`를 사용한 debounced 함수 관리**: `useMemo` 대신 `useRef`를 사용하여 안정적인 참조 유지
2. **cleanup 함수의 중요성**: 타이머나 구독을 cleanup하지 않으면 메모리 누수 발생
3. **상태 변화에 따른 조건부 실행**: 로그아웃 중에는 모달이 열리지 않도록 명시적으로 조건 체크
4. **의존성 배열 최적화**: 관심사를 분리하여 각 effect의 역할을 명확히 함

# 헬퍼 함수 (Helper Function)

## 정의

헬퍼 함수는 특정 작업을 수행하는 **재사용 가능한 작은 함수**입니다. 반복되는 로직을 모아서 코드의 재사용성을 높이고 가독성을 개선합니다.

## 특징

- **재사용성**: 여러 곳에서 사용 가능
- **단일 책임**: 하나의 명확한 작업만 수행
- **독립성**: 다른 함수에 의존하지 않음
- **유틸리티성**: 공통 작업을 간단하게 처리

## 프로젝트 내 헬퍼 함수 예시

### 1. 스타일링 헬퍼 (`lib/utils.ts`)

```typescript
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- **용도**: CSS 클래스명 병합
- **사용**: `cn("class1", "class2")` → Tailwind 클래스명 합치기

### 2. 숫자 포맷팅 헬퍼 (`components/utils/formatter.ts`)

```typescript
export function formatNumberWithSuffix(num: number): string {
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}
```

- **용도**: 숫자를 읽기 쉬운 형식으로 변환
- **예시**: `formatNumberWithSuffix(1500)` → `"1.5K"`

### 3. YouTube URL 파싱 헬퍼 (`lib/utils/youtube-url-parser.ts`)

```typescript
export function extractVideoId(url: string): string | null {
  return parseYouTubeUrl(url).videoId;
}
```

- **용도**: YouTube URL에서 videoId 추출
- **예시**: `extractVideoId("https://youtube.com/watch?v=abc123")` → `"abc123"`

### 4. Toast 알림 헬퍼 (`containers/video-summary/toast-alert-type.constant.ts`)

```typescript
// 알림 타입 정의
export const scriptAlertTypes = {
  isSubmitting: {
    message: "요약을 위해 스크립트를 수집하고 있어요.",
    duration: 3000,
    style: { "--width": "min(90vw, 270px)" },
  },
  invalidInputEmpty: {
    message: "유튜브 영상 링크를 입력해주세요",
    duration: 3000,
  },
  // ... 더 많은 타입들
} as const;

// 헬퍼 함수
export function toastWithAlertType(
  key: ScriptAlertKey,
  options?: Omit<ExternalToast, "duration" | "style">
) {
  const alertType = scriptAlertTypes[key];
  return toast(alertType.message, {
    duration: alertType.duration,
    ...("style" in alertType && alertType.style ? { style: alertType.style } : {}),
    ...options,
  });
}
```

- **용도**: 일관된 Toast 알림 메시지 표시
- **사용 예시**: 
  ```typescript
  // ❌ 나쁜 예: 매번 반복
  toast("요약을 위해 스크립트를 수집하고 있어요.", { duration: 3000 });
  
  // ✅ 좋은 예: 헬퍼 함수 사용
  toastWithAlertType("isSubmitting");
  ```

**장점:**
- 메시지와 설정을 한 곳에서 관리
- 타입 안정성 보장 (`ScriptAlertKey` 타입)
- 코드 중복 제거
- 일관된 UX 제공

## 헬퍼 함수의 장점

1. **코드 중복 제거**: 반복되는 로직을 한 곳에서 관리
2. **유지보수 용이**: 한 곳만 수정하면 모든 곳에 반영
3. **테스트 용이**: 작은 단위로 테스트 가능
4. **가독성 향상**: 함수 이름으로 의도가 명확해짐

## 헬퍼 함수 위치

프로젝트에서 헬퍼 함수는 주로 다음 폴더에 위치합니다:

- `lib/utils/` - 공통 유틸리티 함수
- `components/utils/` - 컴포넌트 관련 유틸리티
- `containers/*/utils/` - 특정 컨테이너의 유틸리티

## 요약

헬퍼 함수는 **반복되는 작업을 간단하고 재사용 가능하게 만드는 작은 함수**입니다. 코드의 가독성과 유지보수성을 크게 향상시킵니다.