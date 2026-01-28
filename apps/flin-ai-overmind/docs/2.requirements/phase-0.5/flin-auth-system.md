# Flin AI Overmind 인증 시스템 설계

## 1. 암호 인증 방식 배경 및 논리

### 1.1 배경
현재 Flin AI Overmind 서버는 다양한 API 엔드포인트를 제공하고 있으며, 이들 API에 대한 보안 강화가 필요합니다. 특히 다음과 같은 요구사항이 있습니다:

- **API 접근 제어**: 인증되지 않은 클라이언트의 API 접근을 차단
- **간단한 구현**: 복잡한 사용자 관리 시스템 없이 빠른 구현 가능
- **서버 간 통신**: 마이크로서비스 간 통신에서 사용할 수 있는 간단한 인증 방식
- **개발 편의성**: 개발 단계에서 쉽게 테스트할 수 있는 방식

### 1.2 인증 방식 논리

#### 1.2.1 Secret Key 기반 인증
```
서버 시크릿 키 → HMAC-SHA256 해시 → 인증 토큰 생성
```

**장점:**
- 구현이 간단하고 빠름
- 서버 리소스 사용량이 적음
- 확장성이 좋음
- 마이크로서비스 아키텍처에 적합

**보안 고려사항:**
- 시크릿 키는 환경변수로 관리
- HTTPS 통신 필수
- 토큰은 무제한 유효 (시크릿 키 변경 시 자동 무효화)

#### 1.2.2 인증 플로우
```
1. 개발자가 npm run auth:token으로 토큰 생성
2. 클라이언트가 서버에 API 요청 (X-Flin-Auth 헤더에 토큰 포함)
3. 서버가 토큰 검증 (시크릿 키 기반)
4. 유효한 경우 요청 처리, 무효한 경우 401 Unauthorized 반환
```

## 2. 구현 방법

### 2.1 환경 설정

#### 2.1.1 환경변수 추가
```env
# Flin Auth Configuration
FLIN_SECRET_KEY=your-super-secret-key-minimum-32-characters-long
```

#### 2.1.2 환경 스키마 업데이트
`src/config/env.schema.ts`에 다음 필드 추가:
```typescript
// Flin Auth Configuration
FLIN_SECRET_KEY: z.string().min(32),
```

### 2.2 인증 서비스 구현

#### 2.2.1 AuthService 생성
```typescript
// src/common/auth/auth.service.ts
@Injectable()
export class AuthService {
  constructor(private configService: ConfigService) {}

  validateToken(token: string): boolean {
    const secretKey = this.configService.get('FLIN_SECRET_KEY');
    
    // 방법 1: 시크릿 키 직접 비교 (가장 간단, 무제한 유효)
    if (token === secretKey) {
      return true;
    }

    // 방법 2: 시크릿 키로 생성된 고정 토큰 비교 (무제한 유효)
    const expectedToken = crypto
      .createHmac('sha256', secretKey)
      .update('flin-auth-token')
      .digest('hex');

    return token === expectedToken;
  }
}
```

### 2.3 인증 가드 구현

#### 2.3.1 AuthGuard 생성
```typescript
// src/common/auth/auth.guard.ts
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['x-flin-auth'];
    
    if (!authHeader) {
      throw new UnauthorizedException('X-Flin-Auth header is required');
    }
    
    if (!this.authService.validateToken(authHeader)) {
      throw new UnauthorizedException('Invalid authentication token');
    }
    
    return true;
  }
}
```

### 2.4 전역 가드 적용

#### 2.4.1 AppModule 업데이트
```typescript
// src/app.module.ts
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './common/auth/auth.guard';

@Module({
  // ... existing imports
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
```

### 2.5 예외 처리

#### 2.5.1 Public 데코레이터 (선택사항)
인증이 필요 없는 엔드포인트를 위한 데코레이터:
```typescript
// src/common/auth/public.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

#### 2.5.2 AuthGuard 업데이트
```typescript
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return true;
    }
    
    // ... existing validation logic
  }
}
```

## 3. 사용 방법

### 3.1 토큰 생성 스크립트

#### 3.1.1 스크립트 실행
```bash
# 토큰 생성 스크립트 실행
npm run auth:token
```

#### 3.1.2 스크립트 출력 예시
```
🔑 방법 1: 시크릿 키 직접 사용 (무제한 유효)
X-Flin-Auth: your-secret-key-from-env

🔐 방법 2: 해시된 토큰 사용 (무제한 유효)
X-Flin-Auth: fa8c7aba6be049777def41e5717c124114f48b932311d2b487bc39ecfd5a2d80

ℹ️  토큰 만료 정책:
   - 토큰은 무제한 유효합니다
   - 시크릿 키가 변경되면 모든 토큰이 자동으로 무효화됩니다
```

### 3.2 클라이언트 측 구현

#### 3.2.1 직접 시크릿 키 사용 (권장)
```typescript
// 환경변수에서 시크릿 키를 직접 가져와서 사용
const secretKey = process.env.FLIN_SECRET_KEY;

// API 요청 시 헤더에 직접 포함
const response = await fetch('/api/endpoint', {
  headers: {
    'X-Flin-Auth': secretKey,
    'Content-Type': 'application/json',
  },
});
```

#### 3.2.2 해시된 토큰 사용 (선택사항)
```typescript
import * as crypto from 'crypto';

const secretKey = process.env.FLIN_SECRET_KEY;
const token = crypto
  .createHmac('sha256', secretKey)
  .update('flin-auth-token')
  .digest('hex');

const response = await fetch('/api/endpoint', {
  headers: {
    'X-Flin-Auth': token,
    'Content-Type': 'application/json',
  },
});
```

### 3.3 테스트 방법

#### 3.3.1 토큰 생성 및 테스트
```bash
# 1. 토큰 생성
npm run auth:token

# 2. 생성된 토큰으로 API 테스트
curl -H "X-Flin-Auth: generated-token-here" http://localhost:4000/auth/test

# 3. 인증 정보 확인 (Public 엔드포인트)
curl http://localhost:4000/auth/info
```

#### 3.3.2 Postman 설정
- Headers 탭에 `X-Flin-Auth` 추가
- 값으로 생성된 토큰 입력 (시크릿 키 직접 사용 또는 해시된 토큰)

#### 3.3.3 curl 명령어 예시
```bash
# 시크릿 키 직접 사용
curl -H "X-Flin-Auth: your-secret-key-from-env" \
     -H "Content-Type: application/json" \
     http://localhost:4000/api/endpoint

# 해시된 토큰 사용
curl -H "X-Flin-Auth: fa8c7aba6be049777def41e5717c124114f48b932311d2b487bc39ecfd5a2d80" \
     -H "Content-Type: application/json" \
     http://localhost:4000/api/endpoint
```

## 4. 보안 고려사항

### 4.1 환경변수 보안
- 시크릿 키는 최소 32자 이상의 랜덤 문자열 사용
- 프로덕션 환경에서는 별도의 시크릿 관리 시스템 사용 권장

### 4.2 통신 보안
- HTTPS 통신 필수
- 토큰이 평문으로 전송되므로 중간자 공격(MITM) 방지 필요

### 4.3 토큰 관리
- **무제한 유효**: 토큰은 시간 제한 없이 유효
- **시크릿 키 변경**: 시크릿 키 변경 시 모든 토큰 자동 무효화
- **토큰 생성**: `npm run auth:token` 스크립트로 새 토큰 생성

## 5. 향후 개선 사항

### 5.1 JWT 토큰 도입
현재 구현은 단순한 HMAC 해시를 사용하지만, 향후 JWT 토큰으로 업그레이드 가능:
- 구조화된 페이로드
- 만료 시간 내장
- 서명 검증

### 5.2 역할 기반 접근 제어 (RBAC)
필요시 사용자 역할에 따른 API 접근 제어 추가 가능

### 5.3 토큰 갱신 메커니즘
장기간 사용을 위한 토큰 갱신 시스템 구현

## 6. 암호화 방식 상세 설명

### 6.1 HMAC-SHA256 알고리즘
```typescript
crypto.createHmac("sha256", secretKey).update("flin-auth-token").digest("hex");
```

**구성 요소:**
- **알고리즘**: SHA-256 (Secure Hash Algorithm 256-bit)
- **키**: 시크릿 키 (최소 32자)
- **페이로드**: "flin-auth-token" (고정 문자열)
- **출력**: 64자리 16진수 문자열

**보안 특징:**
1. **일방향 함수**: 해시에서 원본 복원 불가능
2. **충돌 저항성**: 다른 입력에 대해 같은 해시 생성 확률 2^-256
3. **키 의존성**: 시크릿 키 없이는 유효한 토큰 생성 불가능
4. **무결성**: 토큰이 변경되면 즉시 감지 가능

**작동 원리:**
```
시크릿 키 + "flin-auth-token" → HMAC-SHA256 → 64자리 해시값
```

**예시:**
- 시크릿 키: `test-secret-key-minimum-32-characters-long`
- 페이로드: `flin-auth-token`
- 결과: `fa8c7aba6be049777def41e5717c124114f48b932311d2b487bc39ecfd5a2d80`

### 6.2 토큰 무효화 방법
1. **시크릿 키 변경**: 환경변수 `FLIN_SECRET_KEY` 수정
2. **자동 무효화**: 모든 기존 토큰이 즉시 무효화됨
3. **새 토큰 생성**: `npm run auth:token`으로 새 토큰 생성

## 7. NestJS 전역 가드 설정 기술적 설명

### 7.1 의존성 주입을 통한 전역 가드 등록

#### 7.1.1 기본 구조 이해
```typescript
providers: [
  AppService,                    // 일반적인 서비스 등록
  {                             // 특별한 객체 형태의 등록
    provide: APP_GUARD,          // 제공할 토큰
    useClass: AuthGuard,         // 사용할 클래스
  },
],
```

#### 7.1.2 각 부분 상세 설명

**`providers` 배열**
- NestJS 모듈에서 **의존성 주입 컨테이너**에 등록할 서비스들을 정의
- 이 배열에 등록된 것들은 다른 클래스에서 주입받아 사용 가능

**`AppService`**
- 일반적인 서비스 등록 방식
- `AppService` 클래스를 그대로 등록

**`{ provide: APP_GUARD, useClass: AuthGuard }`**
- **특별한 객체 형태**의 등록 방식
- NestJS의 **특수 토큰**을 사용

### 7.2 APP_GUARD 토큰의 의미

```typescript
import { APP_GUARD } from "@nestjs/core";
```

- `APP_GUARD`는 NestJS에서 제공하는 **특수 토큰**
- 이 토큰으로 등록된 가드는 **전역적으로 적용**됨
- 모든 컨트롤러의 모든 엔드포인트에 자동으로 적용

### 7.3 동작 원리 비교

#### 7.3.1 일반적인 가드 사용 (개별 적용)
```typescript
@Controller()
export class SomeController {
  @Get()
  @UseGuards(AuthGuard)  // 개별적으로 가드 적용
  someMethod() {
    return "protected";
  }
}
```

#### 7.3.2 전역 가드 사용 (자동 적용)
```typescript
// app.module.ts에서 전역 설정
providers: [
  {
    provide: APP_GUARD,
    useClass: AuthGuard,
  },
],

// 모든 컨트롤러에 자동 적용
@Controller()
export class SomeController {
  @Get()
  // @UseGuards(AuthGuard) 불필요 - 자동 적용됨
  someMethod() {
    return "protected";
  }
}
```

### 7.4 실제 동작 과정

1. **앱 시작**: NestJS가 `AppModule`을 로드
2. **가드 등록**: `APP_GUARD` 토큰으로 `AuthGuard` 등록
3. **전역 적용**: 모든 HTTP 요청에 대해 `AuthGuard` 실행
4. **인증 검사**: 각 요청마다 `X-Flin-Auth` 헤더 검증

### 7.5 장점

- **코드 중복 제거**: 모든 컨트롤러에 `@UseGuards(AuthGuard)` 추가 불필요
- **일관성**: 모든 API가 동일한 인증 로직 적용
- **유지보수**: 인증 로직 변경 시 한 곳만 수정

### 7.6 예외 처리

```typescript
@Controller()
export class AppController {
  @Get()
  @Public()  // 이 데코레이터로 인증 제외
  getHello(): string {
    return this.appService.getHello();
  }
}
```

`@Public()` 데코레이터가 있는 엔드포인트는 전역 가드에서 제외됩니다.

### 7.7 다른 등록 방식과 비교

```typescript
// 방법 1: 일반 서비스 등록
providers: [AppService]

// 방법 2: 팩토리 함수 사용
providers: [
  {
    provide: 'CUSTOM_TOKEN',
    useFactory: () => new SomeService(),
  }
]

// 방법 3: 값 직접 제공
providers: [
  {
    provide: 'API_KEY',
    useValue: 'your-api-key',
  }
]

// 방법 4: 전역 가드 등록 (현재 사용)
providers: [
  {
    provide: APP_GUARD,
    useClass: AuthGuard,
  }
]
```

### 7.8 의존성 주입 컨테이너의 역할

NestJS의 의존성 주입 시스템은 다음과 같이 작동합니다:

1. **토큰 기반 등록**: `provide`에 지정된 토큰으로 서비스 등록
2. **자동 주입**: `@Injectable()` 데코레이터가 있는 클래스들을 자동으로 인스턴스화
3. **생명주기 관리**: 싱글톤 패턴으로 인스턴스 관리
4. **순환 의존성 해결**: 복잡한 의존성 관계 자동 해결

이렇게 `APP_GUARD` 토큰을 사용하면 NestJS가 자동으로 모든 엔드포인트에 인증 가드를 적용해줍니다! 🛡️

## 8. 구현 체크리스트

- [x] 환경변수 설정 (`FLIN_SECRET_KEY`)
- [x] 환경 스키마 업데이트
- [x] AuthService 구현
- [x] AuthGuard 구현
- [x] 전역 가드 적용
- [x] Public 데코레이터 구현
- [x] 토큰 생성 스크립트 구현
- [x] API 문서 업데이트 (README)
- [x] 보안 검토 및 테스트
- [x] NestJS 전역 가드 기술 문서화
