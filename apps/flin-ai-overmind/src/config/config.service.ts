import { Injectable } from "@nestjs/common";
import { ConfigService as NestConfigService } from "@nestjs/config";
import { EnvConfig } from "./env.schema";

@Injectable()
export class ConfigService {
  constructor(private configService: NestConfigService<EnvConfig, true>) {}

  get isDevelopment(): boolean {
    return this.nodeEnv === "development";
  }

  get isProduction(): boolean {
    return this.nodeEnv === "production";
  }

  get isTest(): boolean {
    return this.nodeEnv === "test";
  }

  get nodeEnv(): string {
    return this.configService.get("NODE_ENV", { infer: true });
  }

  get port(): number {
    return this.configService.get("PORT", { infer: true });
  }

  // Database Configuration
  get database() {
    return {
      host: this.configService.get("RAW_DB_HOST", { infer: true }),
      port: this.configService.get("RAW_DB_PORT", { infer: true }),
      username: this.configService.get("RAW_DB_USERNAME", { infer: true }),
      password: this.configService.get("RAW_DB_PASSWORD", { infer: true }),
      database: this.configService.get("RAW_DB_DATABASE", { infer: true }),
    };
  }

  // OpenAI Configuration
  get openai() {
    return {
      apiKey: this.configService.get("OPENAI_API_KEY", { infer: true }),
      model: this.configService.get("OPENAI_MODEL", { infer: true }),
      maxTokens: this.configService.get("OPENAI_MAX_TOKENS", { infer: true }),
    };
  }

  // YouTube API Configuration
  get youtube() {
    return {
      apiKey: this.configService.get("YOUTUBE_API_KEY", { infer: true }),
    };
  }

  // Flin Auth Configuration
  get flinAuth() {
    return {
      secretKey: this.configService.get("FLIN_SECRET_KEY", { infer: true }),
    };
  }

  get<T = string>(key: string, defaultValue?: T): T {
    const value = this.configService.get(key as keyof EnvConfig, {
      infer: true,
    });
    return (value !== undefined ? value : defaultValue) as T;
  }
}
