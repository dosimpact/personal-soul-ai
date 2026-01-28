import { Module } from "@nestjs/common";
import { ConfigModule as NestConfigModule } from "@nestjs/config";
import { ConfigService } from "./config.service";
import { envSchema } from "./env.schema";

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true, // NestConfigModule 호출 시점에 이미 글로벌 모듈로 등록이 된다.
      envFilePath: [".env.local", ".env"],
      validate: (config) => {
        const result = envSchema.safeParse(config);

        if (!result.success) {
          console.error(
            "❌ Invalid environment variables:",
            result.error.flatten().fieldErrors,
          );

          throw new Error("Invalid environment variables");
        }

        return result.data;
      },
    }),
  ],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
