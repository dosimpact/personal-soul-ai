
# DB 데이터 간헐적 fetching 실패  

2025-12-02T08:53:48.660162462Z [Nest] 1  - 12/02/2025, 8:53:48 AM   ERROR [ExceptionsHandler] Error: Connection terminated unexpectedly

2025-12-02T08:53:48.660180212Z     at Connection.<anonymous> (/app/node_modules/.pnpm/pg@8.16.3/node_modules/pg/lib/client.js:136:73)

2025-12-02T08:53:48.660182004Z     at Object.onceWrapper (node:events:638:28)

2025-12-02T08:53:48.660183045Z     at Connection.emit (node:events:524:28)

2025-12-02T08:53:48.660183962Z     at Socket.<anonymous> (/app/node_modules/.pnpm/pg@8.16.3/node_modules/pg/lib/connection.js:62:12)

2025-12-02T08:53:48.660185087Z     at Socket.emit (node:events:524:28)

2025-12-02T08:53:48.660186087Z     at TCP.<anonymous> (node:net:343:12)


---

원인 커넥션 풀 , 동시요청 처리 실패  

대응 : 
```js
  extra: {
          // 최대 연결 수 (기본값: 10)
          // 동시에 사용할 수 있는 최대 연결 수
          // 연결이 모두 사용 중이면 새 요청은 연결이 반환될 때까지 대기
          max: 20,
          // 최소 연결 수 (기본값: 0)
          // 항상 유지할 연결 수로, 빠른 응답을 위해 미리 연결을 준비
          min: 5,
          // 유휴 연결 타임아웃 (기본값: 10000ms = 10초)
          // 사용하지 않는 연결을 풀에서 제거하기 전 대기 시간
          // PostgreSQL 서버의 idle_in_transaction_session_timeout과 맞춰야 함
          idleTimeoutMillis: 30000,
          // 연결 대기 타임아웃 (기본값: 0 = 무한 대기)
          // 새 연결을 얻기 위해 대기할 최대 시간
          // 타임아웃 시 에러 발생
          connectionTimeoutMillis: 10000,
          // 연결 유지 활성화 (기본값: false)
          // TCP 연결을 유지하여 재연결 오버헤드 감소
          keepAlive: true,
          // 연결 유지 초기 지연 시간 (기본값: 0)
          // 첫 keepalive 패킷 전송 전 대기 시간
          keepAliveInitialDelayMillis: 10000,
        },
```