# 인증관리 컨테이너


## 컴포넌트  
서버 인증 확인 
- LoginGuard : 서버 컴포넌트에서 인증 확인 및 리다이렉트  

클라이언트 인증 확인 
- session-context.tsx : 클라이언트 세션 관리
- useAuth.ts: 세션 확인 및 로그아웃  
- withLogin.tsx : 로그인 확인 HOC, 리다이렉트 처리  


### Next.js 플로우  

```
브라우저 요청
    ↓
① Middleware (모든 요청에 대해 실행)
    ↓
② 경로 매칭 & 라우팅
    ↓
③-A) /api/* → API Route Handler 실행 → 응답 반환 (종료)
    OR
③-B) /app/* → 페이지 렌더링 프로세스 시작
    ↓
④ Server Components (RSC) 렌더링
    - Layout (서버 컴포넌트)
    - Page (서버 컴포넌트)
    - 데이터 fetching (서버에서)
    ↓
⑤ RSC Payload + Client Component 번들 생성
    ↓
⑥ 브라우저로 HTML + Hydration 데이터 전송
    ↓
⑦ 클라이언트에서 Hydration
    - Client Components 활성화
    - useEffect, onClick 등 이벤트 핸들러 연결
```


## 트러블 슈팅  


서버 컴포넌트에서는 커스텀 훅 사용이 불가능 하다.  
- (예외적으로 프로미스를 리턴하는 `use`를 사용 가능하다던데.)

```tsx
// 서버 컴포넌트에서 인증 체크하는 커스텀훅 - 불가능  
export async function useAuthServerSide() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return null;
}
---
// 서버 전용 유틸리티 함수로 작성하는것은 가능하다.  
export async function authGuard() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // 사용자 인증 실패 시 리디렉션
    redirect("/"); 
  }

  // 필요한 경우 user 객체를 반환할 수도 있습니다.
  return user;
}
```
