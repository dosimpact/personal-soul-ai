#!/usr/bin/env ts-node

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

interface DeployOptions {
  version: string;
  imageName: string;
  dockerfilePath: string;
}

class DockerDeployer {
  private options: DeployOptions;

  constructor(version: string) {
    this.options = {
      version,
      imageName: "ehdudtkatka/flin-ai-overmind",
      dockerfilePath: "docker/Dockerfile",
    };
  }

  private validateVersion(version: string): void {
    const versionRegex = /^\d+\.\d+\.\d+$/;
    if (!versionRegex.test(version)) {
      throw new Error(
        `잘못된 버전 형식입니다: ${version}. 올바른 형식: x.y.z (예: 2.0.1)`
      );
    }
  }

  private checkDockerfileExists(): void {
    if (!existsSync(this.options.dockerfilePath)) {
      throw new Error(
        `Dockerfile을 찾을 수 없습니다: ${this.options.dockerfilePath}`
      );
    }
  }

  private executeCommand(command: string, description: string): void {
    console.log(`🚀 ${description} 실행 중...`);
    console.log(`명령어: ${command}`);

    try {
      execSync(command, {
        stdio: "inherit",
        cwd: process.cwd(),
      });
      console.log(`✅ ${description} 완료!`);
    } catch (error) {
      console.error(`❌ ${description} 실패:`, error);
      process.exit(1);
    }
  }

  public build(): void {
    const buildCommand = `docker build -t ${this.options.imageName}:latest -t ${this.options.imageName}:${this.options.version} -f ${this.options.dockerfilePath} .`;
    this.executeCommand(buildCommand, "Docker 이미지 빌드");
  }

  public push(): void {
    const pushLatestCommand = `docker push ${this.options.imageName}:latest`;
    const pushVersionCommand = `docker push ${this.options.imageName}:${this.options.version}`;

    this.executeCommand(pushLatestCommand, "latest 태그 푸시");
    this.executeCommand(
      pushVersionCommand,
      `${this.options.version} 태그 푸시`
    );
  }

  public cleanup(): void {
    const deleteLatestCommand = `docker rmi ${this.options.imageName}:latest`;
    const deleteVersionCommand = `docker rmi ${this.options.imageName}:${this.options.version}`;

    // latest 태그 삭제 (실패해도 계속 진행)
    try {
      this.executeCommand(deleteLatestCommand, "latest 태그 이미지 삭제");
    } catch (error) {
      console.log(`⚠️  latest 태그 이미지 삭제 실패 (이미 삭제되었을 수 있음)`);
    }

    // 버전 태그 삭제 (실패해도 계속 진행)
    try {
      this.executeCommand(
        deleteVersionCommand,
        `${this.options.version} 태그 이미지 삭제`
      );
    } catch (error) {
      console.log(
        `⚠️  ${this.options.version} 태그 이미지 삭제 실패 (이미 삭제되었을 수 있음)`
      );
    }
  }

  public deploy(): void {
    console.log(`🎯 Docker 배포 시작 - 버전: ${this.options.version}`);
    console.log(`📦 이미지: ${this.options.imageName}`);
    console.log("");

    this.validateVersion(this.options.version);
    this.checkDockerfileExists();

    this.build();
    this.push();
    this.cleanup();

    console.log("");
    console.log("🎉 배포 완료! 이미지가 성공적으로 푸시되었습니다.");
    console.log("🧹 로컬 이미지 정리 완료!");
    console.log("📋 푸시된 이미지 태그:");
    console.log(`   - ${this.options.imageName}:latest`);
    console.log(`   - ${this.options.imageName}:${this.options.version}`);
  }
}

function printUsage(): void {
  console.log("📖 사용법:");
  console.log("  npx ts-node scripts/docker-deploy.ts <version>");
  console.log("");
  console.log("📝 예시:");
  console.log("  npx ts-node scripts/docker-deploy.ts 2.0.1");
  console.log("  npx ts-node scripts/docker-deploy.ts 2.1.0");
  console.log("");
  console.log("⚠️  버전 형식: x.y.z (예: 2.0.1, 1.5.3)");
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("❌ 버전을 지정해주세요.");
    console.log("");
    printUsage();
    process.exit(1);
  }

  if (args.length > 1) {
    console.error("❌ 너무 많은 인자가 제공되었습니다.");
    console.log("");
    printUsage();
    process.exit(1);
  }

  const version = args[0];

  if (version === "--help" || version === "-h") {
    printUsage();
    process.exit(0);
  }

  try {
    const deployer = new DockerDeployer(version);
    deployer.deploy();
  } catch (error) {
    console.error("❌ 배포 중 오류가 발생했습니다:", (error as Error).message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
