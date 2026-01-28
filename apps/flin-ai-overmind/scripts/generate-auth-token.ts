#!/usr/bin/env node

/**
 * Flin Auth Token Generator
 *
 * 시크릿 키를 사용하여 인증 토큰을 생성하는 스크립트입니다.
 *
 * 사용법:
 *   "auth:token": "ts-node scripts/generate-auth-token.ts",
 */

import * as crypto from "node:crypto";
import * as dotenv from "dotenv";

// .env 파일 로드
dotenv.config({ path: ".env.local" });

function generateAuthToken(): string {
  const secretKey = process.env.FLIN_SECRET_KEY;

  if (!secretKey) {
    console.error("❌ FLIN_SECRET_KEY 환경변수가 설정되지 않았습니다.");
    console.log("💡 .env 파일에 FLIN_SECRET_KEY를 추가해주세요.");
    process.exit(1);
  }

  if (secretKey.length < 32) {
    console.error("❌ FLIN_SECRET_KEY는 최소 32자 이상이어야 합니다.");
    process.exit(1);
  }

  // 방법 1: 시크릿 키 직접 사용 (무제한 유효)
  console.log("🔑 방법 1: 시크릿 키 직접 사용 (무제한 유효)");
  console.log(`X-Flin-Auth: ${secretKey}`);
  console.log();

  // 방법 2: 해시된 토큰 생성 (무제한 유효)
  const hashedToken = crypto
    .createHmac("sha256", secretKey) // HMAC-SHA256 (Hash-based Message Authentication Code)
    .update("flin-auth-token")
    .digest("hex");

  console.log("🔐 방법 2: 해시된 토큰 사용 (무제한 유효)");
  console.log(`X-Flin-Auth: ${hashedToken}`);
  console.log();

  console.log("ℹ️  토큰 만료 정책:");
  console.log("   - 토큰은 무제한 유효합니다");
  console.log("   - 시크릿 키가 변경되면 모든 토큰이 자동으로 무효화됩니다");
  console.log();

  console.log("📋 사용 예시:");
  console.log(
    'curl -H "X-Flin-Auth: your-token-here" http://localhost:4000/auth/test'
  );

  return hashedToken;
}

// 스크립트 실행
if (require.main === module) {
  generateAuthToken();
}

export { generateAuthToken };
