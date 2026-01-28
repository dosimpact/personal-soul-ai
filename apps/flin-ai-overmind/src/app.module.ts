import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { APP_GUARD } from "@nestjs/core";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "./config/config.module";
import { ConfigService } from "./config/config.service";
import { AuthModule } from "./common/auth/auth.module";
import { AuthGuard } from "./common/auth/auth.guard";
import { GhostPublisherModule } from "./publisher/ghost-publisher/ghost-publisher.module";
import { ThreadPublisherModule } from "./publisher/thread-publisher/thread-publisher.module";
import { YoutubeCollectorModule } from "./youtube-collector/youtube-collector.module";
import { YoutubeSummarizerV2Module } from "./youtube-summarizer-v2/youtube-summarizer-v2.module";
import { ContentPublisherModule } from "./content-publisher/content-publisher.module";
import { RawDataYoutubeVideoScript } from "./youtube-collector/entities/raw-data-youtube-video-script.entity";
import { SeedDataYoutubeChannel } from "./youtube-collector/entities/seed-data-youtube-channel.entity";
import { RawYoutubeVideo } from "./youtube-collector/entities/raw-youtube-video.entity";
import { SummaryYoutubeVideoScriptV2 } from "./youtube-summarizer-v2/entities";
import { PromptManagement } from "./prompt-management/entities/prompt-management.entity";
import { QdrantBasicModule } from "./qdrant-basic/qdrant-basic.module";

@Module({
  imports: [
    ConfigModule,
    AuthModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: "postgres",
        host: configService.database.host,
        port: configService.database.port,
        username: configService.database.username,
        password: configService.database.password,
        database: configService.database.database,
        entities: [
          // YT Raw Data 엔티티
          SeedDataYoutubeChannel,
          RawYoutubeVideo,
          RawDataYoutubeVideoScript,
          // 프롬프트 관리 엔티티
          PromptManagement,
          // YouTube Summarizer V2 엔티티
          SummaryYoutubeVideoScriptV2,
        ],
        synchronize: false,
        logging: false, // configService.isDevelopment,
        // PostgreSQL 연결 풀 설정 연결 풀은 연결을 재사용하여 동시 요청을 효율적으로 처리합니다.
        extra: {
          // 최대 연결 수 (기본값: 10) 동시에 사용할 수 있는 최대 연결 수 연결이 모두 사용 중이면 새 요청은 연결이 반환될 때까지 대기
          max: 30,
          // 최소 연결 수 (기본값: 0) 항상 유지할 연결 수로, 빠른 응답을 위해 미리 연결을 준비
          min: 5,
          // 유휴 연결 타임아웃 (기본값: 10000ms = 10초) 사용하지 않는 연결을 풀에서 제거하기 전 대기 시간
          // PostgreSQL 서버의 idle_in_transaction_session_timeout과 맞춰야 함
          idleTimeoutMillis: 30000,
          // 연결 대기 타임아웃 (기본값: 0 = 무한 대기) 새 연결을 얻기 위해 대기할 최대 시간 타임아웃 시 에러 발생
          connectionTimeoutMillis: 10000,
          // 연결 유지 활성화 (기본값: false)  TCP 연결을 유지하여 재연결 오버헤드 감소
          keepAlive: true,
          // 연결 유지 초기 지연 시간 (기본값: 0) 첫 keepalive 패킷 전송 전 대기 시간
          keepAliveInitialDelayMillis: 10000,
        },
      }),
      inject: [ConfigService],
    }),
    YoutubeCollectorModule,
    // NotionPublisherModule,
    GhostPublisherModule,
    ThreadPublisherModule,
    ContentPublisherModule,
    YoutubeSummarizerV2Module,
    QdrantBasicModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
