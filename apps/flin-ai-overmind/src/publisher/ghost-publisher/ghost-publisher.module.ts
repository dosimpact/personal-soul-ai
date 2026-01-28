import { Module } from "@nestjs/common";
import { GhostPublisherController } from "./ghost-publisher.controller";
import { GhostPublisherService } from "./ghost-publisher.service";

@Module({
  controllers: [GhostPublisherController],
  providers: [GhostPublisherService],
  exports: [GhostPublisherService],
})
export class GhostPublisherModule {}
