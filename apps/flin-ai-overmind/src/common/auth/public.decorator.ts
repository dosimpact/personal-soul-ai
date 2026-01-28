import { SetMetadata } from "@nestjs/common";

/**
 * Public 메타데이터 키
 */
export const IS_PUBLIC_KEY = "isPublic";

/**
 * Public 데코레이터 함수
 *
 * 이 함수는 NestJS의 SetMetadata를 사용하여 메타데이터를 설정합니다.
 *
 * 사용법:
 * @Controller()
 * export class AppController {
 *   @Get()
 *   @Public()  // 이 엔드포인트는 인증을 건너뜀
 *   getHello(): string {
 *     return "Hello World";
 *   }
 * }
 *
 * 동작 원리:
 * 1. @Public() 데코레이터가 메서드에 적용됨
 * 2. SetMetadata(IS_PUBLIC_KEY, true)가 실행되어 메타데이터 설정
 * 3. AuthGuard에서 Reflector로 이 메타데이터를 확인
 * 4. 메타데이터가 있으면 인증을 건너뛰고 요청을 허용
 *
 * @returns 메타데이터 설정 함수
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
