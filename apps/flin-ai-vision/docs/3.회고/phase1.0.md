# 문제정의가 제대로 안되어 있다.  

phase 0.2, 0.5 연이은 실패, 무엇을 해결하고 무엇이 성공인지 다시 명확하게 하자.  


# sql 정리한번 할 필요가 있다.  


# HydrationBoundary vs ReactQueryStreamedHydration

HydrationBoundary 질문 )  아래 내용이 맞아? 
- 최초 서버 컴포넌트에서 prefetch결과를 같이 보내서 브라우저의 react-query와 통합된다.
- SSR 스트리밍을 사용하면 그 내용도 역시 브라우저의 react-query와 통합된다.
- next.js에서 후속 주소에서 탐색하면서 나오는 ssr과정의 prefetch 결과도 역시 브라우저의 react-query와 통합된다.
- 하지만 브라우저의 react-query에 이미 데이터가 존재하는 경우, 그리고 그 데이터가 fresh라면 무시된다
## 차이점 정리

### HydrationBoundary (전통적 방식)
- **특징**: 페이지/컴포넌트 단위로 사용
- **데이터 전달**: 서버에서 prefetch한 데이터를 한 번에 전달 (HTML에 직렬화된 데이터 포함)
- **장점**: 
  - 페이지별 필요한 데이터만 명시적으로 관리
  - SSR의 의미 유지 (페이지마다 다른 데이터)
  - 안정적이고 검증된 방식
- **단점**: 
  - 페이지마다 `HydrationBoundary`를 추가해야 함
  - 초기 HTML 크기가 커질 수 있음

### ReactQueryStreamedHydration (실험적 방식)
- **특징**: 전역에서 한 번만 설정
- **데이터 전달**: 서버에서 prefetch한 데이터를 스트리밍으로 전달
- **장점**: 
  - 전역 설정으로 모든 페이지에 자동 적용
  - 스트리밍으로 초기 로딩 시간 단축 가능
  - 코드 중복 감소
- **단점**: 
  - 실험적 기능 (`@tanstack/react-query-next-experimental`)
  - `HydrationBoundary`와 함께 사용 시 충돌 가능
  - 모든 페이지의 데이터가 스트리밍됨

## 결정: HydrationBoundary로 통일

실험적 기능인 `ReactQueryStreamedHydration`을 제거하고 안정적인 `HydrationBoundary` 방식으로 통일했습니다.

## HydrationBoundary 동작 방식

### 1. 최초 서버 컴포넌트에서 prefetch 결과를 같이 보내서 브라우저의 react-query와 통합된다
✅ **맞습니다**

- 서버에서 `prefetchQuery`로 데이터를 가져옴
- `dehydrate(queryClient)`로 직렬화
- HTML에 포함되어 클라이언트로 전송
- `HydrationBoundary`가 클라이언트의 `QueryClient`에 `hydrate`하여 통합

### 2. SSR 스트리밍을 사용하면 그 내용도 역시 브라우저의 react-query와 통합된다
⚠️ **부분적으로 맞습니다**

- `HydrationBoundary`는 일반적으로 한 번에 `dehydrate`된 상태를 받습니다
- 스트리밍 SSR과 함께 사용할 수는 있지만, 스트리밍 자체가 React Query와 자동 통합되지는 않습니다
- 스트리밍으로 전달되는 데이터를 통합하려면 각 스트리밍 청크마다 별도로 `HydrationBoundary`를 사용하거나, 스트리밍이 완료된 후 한 번에 하이드레이션해야 합니다

### 3. Next.js에서 후속 주소에서 탐색하면서 나오는 SSR 과정의 prefetch 결과도 역시 브라우저의 react-query와 통합된다
✅ **맞습니다**

- 각 페이지에서 `HydrationBoundary`를 사용하면 해당 페이지의 prefetch 결과가 클라이언트의 React Query 캐시에 통합됩니다
- 예: `/profile` → `/curations` 이동 시 각 페이지의 `HydrationBoundary`가 해당 데이터를 통합합니다

### 4. 하지만 브라우저의 react-query에 이미 데이터가 존재하는 경우, 그리고 그 데이터가 fresh라면 무시된다
✅ **맞습니다**

- 현재 프로젝트의 `staleTime`은 60초입니다
- 클라이언트 캐시에 동일한 쿼리 키의 데이터가 있고 `staleTime` 내(fresh)라면, 서버에서 전달된 데이터는 무시되거나 병합 정책에 따라 처리됩니다
- React Query의 `hydrate`는 기본적으로 기존 캐시를 덮어쓰지만, 캐시 상태(데이터 존재 여부, fresh/stale 여부)에 따라 다르게 동작할 수 있습니다

## 요약

| 항목 | 정확도 | 비고 |
|------|--------|------|
| 1. 최초 서버 prefetch 통합 | ✅ 맞음 | 정확합니다 |
| 2. SSR 스트리밍 통합 | ⚠️ 부분적 | `HydrationBoundary`는 스트리밍과 직접 연동되지 않음 |
| 3. 후속 페이지 탐색 통합 | ✅ 맞음 | 각 페이지의 `HydrationBoundary`가 통합 |
| 4. Fresh 데이터 무시 | ✅ 맞음 | `staleTime` 내 데이터는 무시될 수 있음 |

## Suspense와 HydrationBoundary 함께 사용

### 질문: React Suspense를 사용하더라도 HydrationBoundary가 작동한다?

✅ **맞습니다. Suspense와 HydrationBoundary는 함께 사용할 수 있습니다.**

### 동작 방식

1. **독립적인 역할**
   - `Suspense`: 비동기 작업이 완료될 때까지 fallback UI를 표시
   - `HydrationBoundary`: 서버에서 prefetch한 데이터를 클라이언트의 React Query 캐시에 통합

2. **함께 사용 가능**
   - 두 기능은 서로 독립적으로 작동하므로 함께 사용해도 문제없습니다
   - `Suspense`는 로딩 상태를 관리하고, `HydrationBoundary`는 데이터 하이드레이션을 처리합니다

### 실제 사용 예시 (코드베이스)

```tsx
// app/[locale]/(site)/page.tsx
import { Suspense } from "react";
import { CurationListFetcher } from "@/containers/curations/widgets/curation-list-fetcher";

export default async function Home() {
  return (
    <>
      <VideoSummaryStarter />
      <Suspense>
        <CurationListFetcher /> {/* 내부에서 HydrationBoundary 사용 */}
      </Suspense>
    </>
  );
}
```

```tsx
// containers/curations/widgets/curation-list-fetcher.tsx
export async function CurationListFetcher() {
  const queryClient = getQueryClient();
  
  // 서버에서 prefetch
  await queryClient.prefetchQuery({ ... });
  
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CurationListClient />
    </HydrationBoundary>
  );
}
```

### 동작 순서

1. **서버 사이드**:
   - `Suspense`로 감싼 컴포넌트가 비동기 작업(`prefetchQuery`)을 수행
   - 작업이 완료되기 전까지는 `Suspense`의 fallback이 표시될 수 있음 (서버에서는 보통 null)
   - `prefetchQuery` 완료 후 `HydrationBoundary`가 `dehydrate`된 상태를 포함하여 렌더링

2. **클라이언트 사이드**:
   - `HydrationBoundary`가 서버에서 전달된 데이터를 클라이언트의 React Query 캐시에 통합
   - 클라이언트에서 추가 데이터 로딩이 필요한 경우 `Suspense`가 fallback을 표시할 수 있음

### 주의사항 (공식 문서 기준)

공식 문서에 따르면:

1. **`useSuspenseQuery` 사용 시 주의사항**
   - `useSuspenseQuery`를 사용하려면 **반드시 모든 쿼리를 prefetch해야 합니다**
   - 만약 prefetch를 잊어버리면 프레임워크에 따라 다르게 동작할 수 있습니다
   - 일부 경우에는 서버에서 데이터가 Suspend되어 가져와지지만 클라이언트에 하이드레이션되지 않고, 클라이언트에서 다시 fetch하게 됩니다
   - 이 경우 서버와 클라이언트가 다른 것을 렌더링하려고 시도하여 **마크업 하이드레이션 불일치(hydration mismatch)**가 발생할 수 있습니다

2. **일반 `useQuery`와 `Suspense` 조합**
   - 이 가이드는 일반 `useQuery` API를 사용합니다
   - `useSuspenseQuery`로 대체할 수 있지만, **모든 쿼리를 prefetch해야 한다는 조건**이 있습니다
   - 장점은 클라이언트에서 `<Suspense>`를 사용하여 로딩 상태를 관리할 수 있다는 것입니다

3. **현재 프로젝트의 사용 방식**
   - 현재 프로젝트는 일반 `useQuery`를 사용하고 있으며, `Suspense`로 비동기 컴포넌트를 감싸는 방식을 사용합니다
   - 이 방식은 안전하며, prefetch를 잊어도 하이드레이션 불일치가 발생하지 않습니다

**참고**: 공식 문서 - [Server Rendering & Hydration - A quick note on Suspense](https://tanstack.com/query/v5/docs/framework/react/guides/ssr#a-quick-note-on-suspense)



# db 커넥션 이슈 

1,현상 
- 서버 및 클라이언트에서 10번에 1번꼴로 502 Bad Gateway 에러가 발생한다.
- nginx proxy manager 의 애러로그 확인해서 upstream 서버의 어떤 이슈인지 확인해야 한다.
  - upstream timed out: Nginx의 proxy_read_timeout이 부족하거나 백엔드 서버의 처리 지연 문제.
  - connect() failed: 백엔드 서버의 동시 접속 제한 문제일 가능성이 매우 높습니다.

실제 로그  
- upstream prematurely closed connection while reading response header from upstream
- 의미: Nginx (프록시)가 백엔드 서버(업스트림: http://192.168.5.2:4001)로부터 응답 헤더를 읽는 도중에 백엔드 서버가 먼저 연결을 종료했습니다.
- recv() failed (104: Connection reset by peer) while reading response header from upstream
- 의미: Nginx가 백엔드 서버로부터 응답을 기다리는 동안 강제로 연결이 리셋되었다는 TCP/IP 수준의 오류입니다. Connection reset by peer에서 'peer'는 백엔드 서버를 의미합니다.  

2,next.js, nest.js 오류 확인  
- next.js : Error: Client network socket disconnected before secure TLS connection was established  
- 의미: 클라이언트(요청을 보낸 쪽, 즉 백엔드 서버)의 네트워크 소켓이 보안 TLS 연결(HTTPS)이 완전히 수립되기도 전에 끊어졌습니다.  


```
2025-12-11 12:48:17.277 UTC [28] LOG:  checkpoint complete: wrote 139 buffers (0.8%); 0 WAL file(s) added, 0 removed, 0 recycled; write=14.344 s, sync=0.008 s, total=14.366 s; sync files=24, longest=0.002 s, average=0.001 s; distance=996 kB, estimate=8255 kB
2025-12-11 12:48:51.290 UTC [91700] FATAL:  password authentication failed for user "tatianagamboa"
2025-12-11 12:48:51.290 UTC [91700] DETAIL:  Role "tatianagamboa" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:49:42.359 UTC [91784] FATAL:  password authentication failed for user "tatianaborges"
2025-12-11 12:49:42.359 UTC [91784] DETAIL:  Role "tatianaborges" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:50:46.930 UTC [91885] FATAL:  password authentication failed for user "tatianablom"
2025-12-11 12:50:46.930 UTC [91885] DETAIL:  Role "tatianablom" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:51:40.796 UTC [91978] FATAL:  password authentication failed for user "tatianaaragao"
2025-12-11 12:51:40.796 UTC [91978] DETAIL:  Role "tatianaaragao" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:52:18.003 UTC [92037] LOG:  invalid length of startup packet
2025-12-11 12:52:23.643 UTC [92055] LOG:  invalid length of startup packet
2025-12-11 12:53:02.330 UTC [28] LOG:  checkpoint starting: time
2025-12-11 12:53:12.922 UTC [92131] FATAL:  password authentication failed for user "tatiana.souza"
2025-12-11 12:53:12.922 UTC [92131] DETAIL:  Role "tatiana.souza" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:53:15.508 UTC [28] LOG:  checkpoint complete: wrote 128 buffers (0.8%); 0 WAL file(s) added, 0 removed, 0 recycled; write=13.158 s, sync=0.007 s, total=13.179 s; sync files=21, longest=0.002 s, average=0.001 s; distance=950 kB, estimate=7524 kB
2025-12-11 12:54:16.658 UTC [92240] FATAL:  password authentication failed for user "tatiana.souza"
2025-12-11 12:54:16.658 UTC [92240] DETAIL:  Role "tatiana.souza" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:55:11.294 UTC [92325] FATAL:  password authentication failed for user "tatiana.silva"
2025-12-11 12:55:11.294 UTC [92325] DETAIL:  Role "tatiana.silva" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:56:12.596 UTC [92426] FATAL:  password authentication failed for user "tatiana.nunes"
2025-12-11 12:56:12.596 UTC [92426] DETAIL:  Role "tatiana.nunes" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:57:18.670 UTC [92536] FATAL:  password authentication failed for user "tatiana.demelo"
2025-12-11 12:57:18.670 UTC [92536] DETAIL:  Role "tatiana.demelo" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:58:02.607 UTC [28] LOG:  checkpoint starting: time
2025-12-11 12:58:11.262 UTC [92629] FATAL:  password authentication failed for user "tatiana.couto"
2025-12-11 12:58:11.262 UTC [92629] DETAIL:  Role "tatiana.couto" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 12:58:15.581 UTC [28] LOG:  checkpoint complete: wrote 125 buffers (0.8%); 0 WAL file(s) added, 0 removed, 0 recycled; write=12.959 s, sync=0.004 s, total=12.975 s; sync files=25, longest=0.001 s, average=0.001 s; distance=879 kB, estimate=6860 kB
2025-12-11 12:59:08.490 UTC [92722] FATAL:  password authentication failed for user "tatiana"
2025-12-11 12:59:08.490 UTC [92722] DETAIL:  Role "tatiana" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:00:02.158 UTC [92815] FATAL:  password authentication failed for user "tatiana"
2025-12-11 13:00:02.158 UTC [92815] DETAIL:  Role "tatiana" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:00:57.463 UTC [92899] FATAL:  password authentication failed for user "tathiane.faria"
2025-12-11 13:00:57.463 UTC [92899] DETAIL:  Role "tathiane.faria" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:01:56.784 UTC [93001] FATAL:  password authentication failed for user "tassiane"
2025-12-11 13:01:56.784 UTC [93001] DETAIL:  Role "tassiane" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:02:55.542 UTC [93102] FATAL:  password authentication failed for user "tassianaborcheid"
2025-12-11 13:02:55.542 UTC [93102] DETAIL:  Role "tassianaborcheid" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:03:02.610 UTC [28] LOG:  checkpoint starting: time
2025-12-11 13:03:32.137 UTC [28] LOG:  checkpoint complete: wrote 284 buffers (1.7%); 0 WAL file(s) added, 0 removed, 0 recycled; write=29.511 s, sync=0.004 s, total=29.528 s; sync files=45, longest=0.001 s, average=0.001 s; distance=1961 kB, estimate=6370 kB
2025-12-11 13:03:55.843 UTC [93203] FATAL:  password authentication failed for user "tassiana.mourao"
2025-12-11 13:03:55.843 UTC [93203] DETAIL:  Role "tassiana.mourao" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:05:03.972 UTC [93313] FATAL:  password authentication failed for user "taschetto"
2025-12-11 13:05:03.972 UTC [93313] DETAIL:  Role "taschetto" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:05:58.946 UTC [93406] FATAL:  password authentication failed for user "tasca"
2025-12-11 13:05:58.946 UTC [93406] DETAIL:  Role "tasca" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:07:08.222 UTC [93515] FATAL:  password authentication failed for user "tarsis.faria"
2025-12-11 13:07:08.222 UTC [93515] DETAIL:  Role "tarsis.faria" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:08:02.169 UTC [28] LOG:  checkpoint starting: time
2025-12-11 13:08:05.360 UTC [93616] FATAL:  password authentication failed for user "tarsia.ramos"
2025-12-11 13:08:05.360 UTC [93616] DETAIL:  Role "tarsia.ramos" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:08:14.439 UTC [28] LOG:  checkpoint complete: wrote 120 buffers (0.7%); 0 WAL file(s) added, 0 removed, 0 recycled; write=12.255 s, sync=0.004 s, total=12.270 s; sync files=23, longest=0.001 s, average=0.001 s; distance=845 kB, estimate=5817 kB
2025-12-11 13:09:04.367 UTC [93709] FATAL:  password authentication failed for user "tariane"
2025-12-11 13:09:04.367 UTC [93709] DETAIL:  Role "tariane" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:10:00.016 UTC [93802] FATAL:  password authentication failed for user "tarek"
2025-12-11 13:10:00.016 UTC [93802] DETAIL:  Role "tarek" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:10:57.599 UTC [93901] FATAL:  password authentication failed for user "tarcysios"
2025-12-11 13:10:57.599 UTC [93901] DETAIL:  Role "tarcysios" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:11:53.517 UTC [93987] FATAL:  password authentication failed for user "tarciso"
2025-12-11 13:11:53.517 UTC [93987] DETAIL:  Role "tarciso" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:12:50.735 UTC [94088] FATAL:  password authentication failed for user "tarcisio"
2025-12-11 13:12:50.735 UTC [94088] DETAIL:  Role "tarcisio" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:13:02.529 UTC [28] LOG:  checkpoint starting: time
2025-12-11 13:13:49.602 UTC [94181] FATAL:  password authentication failed for user "tarcianep"
2025-12-11 13:13:49.602 UTC [94181] DETAIL:  Role "tarcianep" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:14:44.610 UTC [94272] FATAL:  password authentication failed for user "taniser"
2025-12-11 13:14:44.610 UTC [94272] DETAIL:  Role "taniser" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:15:15.016 UTC [28] LOG:  checkpoint complete: wrote 1280 buffers (7.8%); 0 WAL file(s) added, 0 removed, 1 recycled; write=132.464 s, sync=0.006 s, total=132.488 s; sync files=25, longest=0.001 s, average=0.001 s; distance=9938 kB, estimate=9938 kB
2025-12-11 13:15:40.260 UTC [94365] FATAL:  password authentication failed for user "tanisep"
2025-12-11 13:15:40.260 UTC [94365] DETAIL:  Role "tanisep" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"
2025-12-11 13:16:34.572 UTC [94457] FATAL:  password authentication failed for user "tanised"
2025-12-11 13:16:34.572 UTC [94457] DETAIL:  Role "tanised" does not exist.
	Connection matched pg_hba.conf line 100: "host all all all scram-sha-256"

```


3, TCP 커넥션 프록시의 오해  

- ssh 터널링을 해야함
- db connection은 tcp (4계층) 으로 http와 다른 프로토콜을 사용한다. 
- nginx proxy manager 는 http (7계층) 으로 프로토콜을 사용한다. 
- stream 이라는 tcp수준의 프록시 기능이 있기는 하다.  



4, ⚠️ PostgreSQL 설정 (pg_hba.conf)의 마무리
```
문제점 

nginx proxy manager 에서 아래처럼 설정했어.

- https://postgresql.flin-ai.com/
- http://host.docker.internal:5432

근데 공유기 포트포워딩으로 

퍼블릭 ip 5432:5432 을 연결하면 https://postgresql.flin-ai.com/ 이게 연결이 되고

지금 프록시를 사용하니 위 포트포워딩을 제거했거든? 웃긴게 https://postgresql.flin-ai.com/ 여기서 커넥션 리퓨즈가 나온다?
```


```
# host all all all scram-sha-256

host    all             all             14.52.200.171/32        scram-sha-256
# host    all             all             172.17.0.0/16           scram-sha-256
# host    all             all             172.16.0.0/12           scram-sha-256
host    all             all             192.168.0.0/16          scram-sha-256
```