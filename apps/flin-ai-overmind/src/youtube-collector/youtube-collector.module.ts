import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { YoutubeChannelController } from "./controllers/youtube-channel.controller";
import { YoutubeChannelService } from "./services/youtube-channel.service";
import { YoutubeScriptController } from "./controllers/youtube-script.controller";
import { YoutubeScriptService } from "./services/youtube-script.service";
import { YoutubeFrameCaptureController } from "./controllers/youtube-frame-capture.controller";
import { YoutubeFrameCaptureService } from "./services/youtube-frame-capture.service";
import { YoutubeVideoInfoController } from "./controllers/youtube-video-info.controller";
import { YoutubeVideoInfoService } from "./services/youtube-video-info.service";
import { YoutubeApiController } from "./controllers/youtube-api.controller";
import { YoutubeApiService } from "./services/youtube-api.service";
import { ConfigModule } from "../config/config.module";
import { RawDataYoutubeVideoScript } from "./entities/raw-data-youtube-video-script.entity";
import { RawYoutubeVideo } from "./entities/raw-youtube-video.entity";
import { SeedDataYoutubeChannel } from "./entities/seed-data-youtube-channel.entity";
import { RawDataRepository } from "./repositories/raw-data.repository";
import { RawYoutubeVideoRepository } from "./repositories/raw-youtube-video.repository";
import { SeedDataYoutubeChannelRepository } from "./repositories/seed-data-youtube-channel.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SeedDataYoutubeChannel,
      RawYoutubeVideo,
      RawDataYoutubeVideoScript,
    ]),
    ConfigModule,
  ],
  controllers: [
    YoutubeChannelController,
    YoutubeScriptController,
    YoutubeFrameCaptureController,
    YoutubeVideoInfoController,
    YoutubeApiController,
  ],
  providers: [
    YoutubeChannelService,
    YoutubeScriptService,
    YoutubeFrameCaptureService,
    YoutubeVideoInfoService,
    YoutubeApiService,
    RawDataRepository,
    RawYoutubeVideoRepository,
    SeedDataYoutubeChannelRepository,
  ],
  exports: [YoutubeScriptService],
})
export class YoutubeCollectorModule {}
