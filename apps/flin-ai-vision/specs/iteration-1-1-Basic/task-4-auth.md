
# Auth (✅)

- [Auth (✅)](#auth-)
  - [리서치](#리서치)
  - [로그인 로직 구현](#로그인-로직-구현)
    - [배포 후 Auth 추가 설정](#배포-후-auth-추가-설정)

## 리서치 

https://nextjs.org/docs/14/app/building-your-application/authentication

- [ ] Authorization : https://nextjs.org/docs/14/app/building-your-application/authentication#protecting-server-actions

Proteching Server Actions : 액션 콜 전에 유효한 세션인지를 확인해야 한다.  
Proteching Route Handlers : 미들웨어를 사용하여 유효한 세션인지를 확인해야 한다.  
Proteching Server Components : 유효한 세션인지를 확인, 권한별로 화면을 달리 랜더링  


- [ ] Session updateSession Middleware : https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=package-manager&package-manager=yarn&queryGroups=framework&framework=nextjs&queryGroups=environment&environment=middleware  
- 미들웨어 보호  

```js
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (
    !user &&
    !request.nextUrl.pathname.startsWith('/login') &&
    !request.nextUrl.pathname.startsWith('/auth')
  ) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
  // creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse
}
```

- [x] Sessions Frequently asked questions : https://supabase.com/docs/guides/auth/sessions
- [ ] CSRF : https://vercel.com/blog/understanding-csrf-attacks
- [ ] XSS : https://vercel.com/guides/understanding-xss-attacks



```md
Access Token (JWT) 만료 시간
- 권장 만료 시간: 대부분의 애플리케이션은 기본 만료 시간인 1시간을 사용해야 합니다.
- 1시간 이상 설정: 보안상의 이유로 권장되지 않지만, 특정 상황에서는 필요할 수 있습니다.
- 5분 이하 설정: 리프레시 토큰으로 서버 부하 증가 및 시간 동기화 문제로 인해 권장되지 않습니다.
- Pro플랜에서 1시간 이상 설정 가능

Refresh Token 재사용 감지
- 일반 규칙: 리프레시 토큰은 한 번만 사용 가능하지만, 두 가지 예외가 있습니다.
- 재사용 간격 내 사용: 기본적으로 10초이며, 서버 및 클라이언트에서 동일한 토큰을 사용할 수 있도록 허용.
- 활성 토큰 반환: 네트워크 문제로 인해 응답을 받지 못한 경우, 활성 토큰을 반환하여 세션 종료 방지.

Access 및 Refresh Tokens의 장점
- 전통적인 세션과의 차이점: JWT 기반 접근 방식은 중앙 서버의 가용성에 의존하지 않으며, 일시적인 장애를 더 잘 견딜 수 있습니다.
- 비용 최적화 및 확장성: 인증 시스템의 서버와 데이터베이스는 이 사용 사례에 대한 트래픽만 처리합니다.

사용자 로그아웃 후 Access Token 사용 방지
- 일반적인 필요성: 대부분의 애플리케이션은 강력한 보장이 필요하지 않으며, JWT 만료 시간을 조정하는 것이 좋습니다.
- 로그아웃 처리: 로그아웃 시 세션이 데이터베이스에서 제거됩니다. JWT의 session_id 클레임을 auth.sessions 테이블과 비교하여 확인할 수 있습니다.


HTTP-Only 쿠키 사용
- 서버 전용 웹 앱: 전통적인 서버 전용 웹 앱에서는 가능하지만, 클라이언트 측 JavaScript를 사용하는 앱에서는 비현실적입니다.
- Supabase JavaScript 라이브러리: 제한된 지원을 제공하며, 서버에서 쿠키나 선호하는 저장소를 사용하도록 설정할 수 있습니다.
```

- [ ] Advanced guide : https://supabase.com/docs/guides/auth/server-side/advanced-guide

```md
Next.js 경로 사전 로드 시 서버 측 세션 문제
- 문제: Next.js의 <Link> 컴포넌트나 Router.push() API를 사용할 때, 브라우저가 액세스 및 리프레시 토큰을 처리하기 전에 서버 측 요청이 전송될 수 있습니다. 이로 인해 인증되지 않은 콘텐츠가 렌더링될 수 있습니다.
- 해결책: 로그인 후 특정 페이지로 리디렉션하여 Supabase 클라이언트 라이브러리가 브라우저에서 토큰을 얻은 후에 사전 로드를 사용하는 페이지로 이동하도록 합니다.

HttpOnly 쿠키 설정
- 필요 없음: 액세스 토큰과 리프레시 토큰은 애플리케이션의 다양한 구성 요소에 전달되도록 설계되었습니다. 브라우저 기반 애플리케이션은 리프레시 토큰에 접근해야 합니다.

서버에서 유효하지 않은 리프레시 토큰 오류
- 원인: 브라우저에서 서버로 전송된 리프레시 토큰이 오래된 경우일 수 있습니다. onAuthStateChange 리스너 콜백에 버그가 없는지 확인하고 애플리케이션 초기 단계에서 등록해야 합니다.
- 해결책: 서버 측에서 오류가 발생하면 브라우저로 렌더링을 연기하여 최신 리프레시 토큰에 접근할 수 있도록 합니다.

쿠키의 Max-Age 설정
- 권장 사항: 짧은 Max-Age나 Expires 설정은 사용자 경험을 저하시킬 수 있습니다. 사용자가 로그아웃했거나 세션이 종료되었는지 확인하려면 getUser()를 사용하세요.

SameSite 속성 설정
- 권장 사항: 기본적으로 Lax를 사용하여 사용자가 사이트로 이동할 때 쿠키를 전송하도록 합니다. 쿠키는 일반적으로 HTTPS를 통해서만 전송되는 Secure 속성이 필요합니다.

CDN 또는 캐시와 서버 측 렌더링 사용
- 주의 사항: 캐시 키에 최소한 리프레시 토큰 쿠키 값을 포함해야 합니다. 그렇지 않으면 다른 사용자의 데이터를 포함한 페이지가 제공될 수 있습니다.
- 권장 사항: 캐시 키를 매시간 또는 그 이하로 무효화하도록 설정합니다.

PKCE 지원 인증 흐름
- 지원 경로: Magic Link, OAuth, 회원가입, 비밀번호 복구 경로에서 PKCE가 지원됩니다. Supabase 클라이언트 라이브러리의 signInWithOtp, signInWithOAuth, signUp, resetPasswordForEmail 메서드에 해당합니다. Phone 및 Email OTP와 PKCE를 사용할 때는 암시적 흐름과 동일하게 액세스 토큰이 본문에 반환됩니다.

```

- [x] Listen to auth events : https://supabase.com/docs/reference/javascript/auth-onauthstatechange

```js
const SessionContext = React.createContext(null)

function main() {
  const [session, setSession] = React.useState(null)

  React.useEffect(() => {
    const {data: { subscription }} = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT') {
          setSession(null)
        } else if (session) {
          setSession(session)
        }
      })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <SessionContext.Provider value={session}>
      <App />
    </SessionContext.Provider>
  )
}

```

- [x] optimistic-checks-with-middleware-optional : https://nextjs.org/docs/app/building-your-application/authentication#optimistic-checks-with-middleware-optional

```js
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createSupabaseMiddlewareClient } from './lib/supabase/server-client';
import { User } from '@supabase/supabase-js';

const authenticatedPaths = ['/protected', '/another-protected-path']; // 인증이 필요한 경로 목록
const authenticatedPathsToRedirect = '/';
const publicOnlyPaths = ['/public-only-path'];
const publicOnlyPathsToRedirect = '/';

async function checkAuthentication(
  request: NextRequest,
  response: NextResponse,
) {
  const supabase = await createSupabaseMiddlewareClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthenticated = user ? true : false;

  response.headers.set('X-Is-Authenticated', isAuthenticated.toString());
  response.headers.set('X-User-Id', String(user?.id));

  return user;
}

function routeProtector(
  request: NextRequest,
  response: NextResponse,
  { user }: { user: User | null },
) {
  const url = request.nextUrl;

  if (authenticatedPaths.includes(url.pathname) && !user) {
    return NextResponse.redirect(
      new URL(authenticatedPathsToRedirect, request.url),
    );
  }

  if (publicOnlyPaths.includes(url.pathname) && user) {
    return NextResponse.redirect(
      new URL(publicOnlyPathsToRedirect, request.url),
    );
  }
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // get Authentication Info
  const user = await checkAuthentication(request, response);

  routeProtector(request, response, { user });

  return response;
}

export const config = {
  matcher: [
    /*
     * BlackListing
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
```

코멘트 : 미들웨어를 통해서 방어하는것이 만능은 아니다. Data Access 레이어에서 방어하는것이 안전한다.  
- Supabase 같은 경우에는 RLS가 있으니 정책에 위반되는 데이터 엑세스는 없을것이다.  
- 하지만 여전히 UI측면에서 로그안 한 사용자가 로그인 페이지를 보는것은 이상하며 이런 케이스를 application 단에서 (next.js - middleware) 처리하는것이 가능하다.    


## 로그인 로직 구현  

- [x] 구글 로그인  
- [x] 카카오 로그인  
- [x] SessionProvider , 타 기기 로그아웃 > 하면 방어  
- [x] 미들웨어 방어
- [x] 라우트 핸들러 방어
- [x] 서버 액션 방어


### 배포 후 Auth 추가 설정 

1.(추가)Redirect URLs
URLs that auth providers are permitted to redirect to post authentication. Wildcards are allowed, for example, https://*.domain.com
- https://flin-ai-vision.vercel.app/

2. 추가 설정 
WEB_HOST_NAME=https://flin-ai-vision.vercel.app/