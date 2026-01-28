import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AIModule } from "../ai/ai.module";
import { YoutubeCollectorModule } from "../youtube-collector/youtube-collector.module";
import { PromptManagementModule } from "../prompt-management/prompt-management.module";
import { SummaryYoutubeVideoScriptV2 } from "./entities";
import { SummaryYoutubeVideoScriptV2Repository } from "./repositories";
import { SummaryGenerateV2Service, SummaryDataV2Service } from "./services";
import {
  SummaryUnifiedV2Controller,
  SummaryDataV2Controller,
} from "./controllers";

@Module({
  imports: [
    TypeOrmModule.forFeature([SummaryYoutubeVideoScriptV2]),
    AIModule,
    YoutubeCollectorModule,
    PromptManagementModule,
  ],
  controllers: [SummaryUnifiedV2Controller, SummaryDataV2Controller],
  providers: [
    SummaryGenerateV2Service,
    SummaryDataV2Service,
    SummaryYoutubeVideoScriptV2Repository,
  ],
  exports: [
    SummaryGenerateV2Service,
    SummaryDataV2Service,
    SummaryYoutubeVideoScriptV2Repository,
  ],
})
export class YoutubeSummarizerV2Module {}
