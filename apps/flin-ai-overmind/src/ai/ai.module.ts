import { Module } from "@nestjs/common";
import { ConfigModule } from "../config/config.module";
import { AIStatusController } from "./controllers/ai-status.controller";
import { OpenAIService } from "./services/openai.service";

@Module({
  imports: [ConfigModule],
  controllers: [AIStatusController],
  providers: [OpenAIService],
  exports: [OpenAIService],
})
export class AIModule {}
