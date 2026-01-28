import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { QdrantBasicController } from "./qdrant-basic.controller";
import { QdrantBasicService } from "./qdrant-basic.service";

@Module({
  imports: [ConfigModule],
  controllers: [QdrantBasicController],
  providers: [QdrantBasicService],
  exports: [QdrantBasicService],
})
export class QdrantBasicModule {}
