#!/usr/bin/env tsx

import { execSync } from "child_process";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import { config } from "dotenv";

// Docker 이미지 설정
const DOCKER_IMAGE_NAME = "ehdudtkatka/flin-ai-vision";
const DOCKER_TAG_LATEST = "latest";

const version = process.argv[2];

if (!version) {
  console.error("버전을 지정해주세요. 예: pnpm docker:deploy 1.0.0");
  process.exit(1);
}

// 환경변수 파일 로드
const envPath = join(__dirname, "..", "docker", ".env.prod");
if (existsSync(envPath)) {
  console.log("📄 환경변수 파일 로드 중...");
  config({ path: envPath });
} else {
  console.log(
    "⚠️  docker/.env.prod 파일이 없습니다. 시스템 환경변수를 사용합니다."
  );
}

console.log(`🚀 AI Chat Web Docker 배포 시작 - 버전: ${version}`);

try {
  // 1. 환경변수 확인
  const requiredEnvVars = [
    "NEXT_PUBLIC_FLIN_AI_SUPABASE_URL",
    "NEXT_PUBLIC_FLIN_AI_SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_AMPLITUDE_API_KEY",
    "NEXT_PUBLIC_GA_ID",
  ];

  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName]
  );
  if (missingVars.length > 0) {
    console.error("❌ 필수 환경변수가 설정되지 않았습니다:");
    missingVars.forEach((varName) => console.error(`   - ${varName}`));
    console.error("\n💡 .env 파일을 확인하거나 환경변수를 설정해주세요.");
    process.exit(1);
  }

  // 2. Docker 이미지 빌드 (환경변수를 빌드 인수로 전달)
  console.log("📦 Docker 이미지 빌드 중...");
  const buildArgs = requiredEnvVars
    .map((varName) => `--build-arg ${varName}=${process.env[varName]}`)
    .join(" ");

  console.log("📦 Docker buildArgs:");
  requiredEnvVars.forEach((varName) => {
    console.log(`   ${varName}=${process.env[varName]}`);
  });

  execSync(
    `docker build ${buildArgs} -t ${DOCKER_IMAGE_NAME}:${version} -t ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST} -f docker/Dockerfile .`,
    {
      stdio: "inherit",
    }
  );

  // 3. Docker Hub에 푸시
  console.log("📤 Docker Hub에 푸시 중...");
  execSync(`docker push ${DOCKER_IMAGE_NAME}:${version}`, {
    stdio: "inherit",
  });
  execSync(`docker push ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST}`, {
    stdio: "inherit",
  });

  // 4. 로컬 Docker 이미지 제거 (디스크 공간 절약)
  console.log("🧹 로컬 Docker 이미지 정리 중...");
  try {
    execSync(`docker rmi ${DOCKER_IMAGE_NAME}:${version}`, {
      stdio: "inherit",
    });
    console.log(`✅ 로컬 이미지 제거 완료: ${DOCKER_IMAGE_NAME}:${version}`);
  } catch (error) {
    console.log(
      `⚠️  이미지 제거 실패 (이미 제거되었을 수 있음): ${DOCKER_IMAGE_NAME}:${version}`
    );
  }

  try {
    execSync(`docker rmi ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST}`, {
      stdio: "inherit",
    });
    console.log(
      `✅ 로컬 이미지 제거 완료: ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST}`
    );
  } catch (error) {
    console.log(
      `⚠️  이미지 제거 실패 (이미 제거되었을 수 있음): ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST}`
    );
  }

  // 5. package.json 버전 업데이트
  console.log("📝 package.json 버전 업데이트 중...");
  const packagePath = join(__dirname, "..", "package.json");
  const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
  packageJson.version = version;
  writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

  console.log("✅ Docker 배포 완료!");
  console.log(`📋 이미지: ${DOCKER_IMAGE_NAME}:${version}`);
  console.log(`📋 최신: ${DOCKER_IMAGE_NAME}:${DOCKER_TAG_LATEST}`);
} catch (error) {
  console.error("❌ Docker 배포 실패:", error);
  process.exit(1);
}
