import { Module } from "@nestjs/common";
import { ThreadPublisherController } from "./thread-publisher.controller";
import { ThreadPublisherService } from "./thread-publisher.service";

@Module({
  controllers: [ThreadPublisherController],
  providers: [ThreadPublisherService],
  exports: [ThreadPublisherService],
})
export class ThreadPublisherModule {}
