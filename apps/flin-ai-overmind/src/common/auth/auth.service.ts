import { Injectable } from "@nestjs/common";
import { ConfigService } from "../../config/config.service";
import * as crypto from "node:crypto";

/**
 * Flin AI Overmind 인증 서비스
 *
 * X-Flin-Auth 헤더의 토큰을 검증하는 서비스를 제공합니다.
 * 토큰 생성은 별도의 스크립트(scripts/generate-auth-token.ts)에서 처리됩니다.
 */
@Injectable()
export class AuthService {
  constructor(private configService: ConfigService) {}

  /**
   * 제공된 토큰이 유효한지 검증합니다.
   * 토큰은 무제한 유효하며, 시크릿 키가 변경되면 자동으로 무효화됩니다.
   *
   * @param token 검증할 토큰
   * @returns 토큰이 유효한지 여부
   */
  validateToken(token: string): boolean {
    if (!token) {
      return false;
    }

    const secretKey = this.configService.flinAuth.secretKey;

    try {
      // 방법 1: 고정 시크릿 키 직접 비교 (가장 간단, 무제한 유효)
      if (token === secretKey) {
        return true;
      }

      // 방법 2: 시크릿 키로 생성된 고정 토큰 비교 (무제한 유효)
      const expectedToken = crypto
        .createHmac("sha256", secretKey)
        .update("flin-auth-token")
        .digest("hex");

      return token === expectedToken;
    } catch (error) {
      return false;
    }
  }
}
