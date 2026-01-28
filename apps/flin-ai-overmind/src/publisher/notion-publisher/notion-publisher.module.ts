import { Module } from "@nestjs/common";
import { NotionPublisherController } from "./notion-publisher.controller";
import { NotionPublisherService } from "./notion-publisher.service";

@Module({
  controllers: [NotionPublisherController],
  providers: [NotionPublisherService],
  exports: [NotionPublisherService],
})
export class NotionPublisherModule {}
