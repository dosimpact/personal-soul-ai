import { Module } from "@nestjs/common";
import { ContentPublisherController } from "./controllers/content-publisher.controller";
import { ContentPublisherService } from "./services/content-publisher.service";
import { NotionPublisherModule } from "../publisher/notion-publisher/notion-publisher.module";
import { GhostPublisherModule } from "../publisher/ghost-publisher/ghost-publisher.module";
import { YoutubeSummarizerV2Module } from "../youtube-summarizer-v2/youtube-summarizer-v2.module";

@Module({
  imports: [
    NotionPublisherModule,
    GhostPublisherModule,
    YoutubeSummarizerV2Module,
  ],
  controllers: [ContentPublisherController],
  providers: [ContentPublisherService],
  exports: [ContentPublisherService],
})
export class ContentPublisherModule {}
