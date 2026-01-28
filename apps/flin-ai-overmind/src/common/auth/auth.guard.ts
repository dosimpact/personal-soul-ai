import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthService } from "./auth.service";
import { IS_PUBLIC_KEY } from "./public.decorator";

/**
 * Flin AI Overmind 인증 가드
 *
 * 모든 HTTP 요청에 대해 X-Flin-Auth 헤더를 검증하여 인증을 수행합니다.
 * @Public() 데코레이터가 적용된 엔드포인트는 인증을 건너뜁니다.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService, // 토큰 검증을 담당하는 서비스
    private reflector: Reflector // 메타데이터를 읽기 위한 리플렉터
  ) {}

  /**
   * 가드가 활성화될 수 있는지 결정하는 메서드
   *
   * @param context 실행 컨텍스트 (요청 정보 포함)
   * @returns true: 인증 통과, false: 인증 실패
   * @throws UnauthorizedException 인증 실패 시 예외 발생
   */
  canActivate(context: ExecutionContext): boolean {
    // 1. @Public() 데코레이터가 적용되었는지 확인
    // getAllAndOverride: 핸들러(메서드)와 클래스 레벨에서 메타데이터를 확인
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), // 현재 실행 중인 메서드 (예: @Get() 메서드)
      context.getClass(), // 현재 실행 중인 클래스 (예: @Controller() 클래스)
    ]);

    // 2. Public 엔드포인트인 경우 인증을 건너뜀
    if (isPublic) {
      return true;
    }

    // 3. HTTP 요청 객체 추출
    // switchToHttp(): HTTP 컨텍스트로 전환하여 Express/Fastify 요청 객체에 접근
    const request: Request = context.switchToHttp().getRequest();

    // 4. X-Flin-Auth 헤더에서 인증 토큰 추출
    // 헤더 이름은 소문자로 변환됨 (Express의 특성)
    const authHeader = request.headers["x-flin-auth"] as string | undefined;

    // 5. 인증 헤더 존재 여부 확인
    if (!authHeader) {
      throw new UnauthorizedException("X-Flin-Auth header is required");
    }

    // 6. 토큰 유효성 검증
    // AuthService의 validateToken 메서드를 통해 토큰 검증
    if (!this.authService.validateToken(authHeader)) {
      throw new UnauthorizedException("Invalid authentication token");
    }

    // 7. 모든 검증을 통과한 경우 인증 성공
    return true;
  }
}
