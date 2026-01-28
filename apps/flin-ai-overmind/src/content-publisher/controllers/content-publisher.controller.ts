import { Body, Controller, Post } from "@nestjs/common";
import { ContentPublisherService } from "../services/content-publisher.service";
import { PublishSummaryContentDto } from "../dto/publish-content.dto";
import { PublishedContentResponse } from "../interfaces/published-content.interface";

@Controller("content-publisher")
export class ContentPublisherController {
  constructor(
    private readonly contentPublisherService: ContentPublisherService,
  ) {}

  @Post("publish-summary")
  async publishSummaryContent(
    @Body() publishSummaryContentDto: PublishSummaryContentDto,
  ): Promise<PublishedContentResponse> {
    return await this.contentPublisherService.publishSummaryContent(
      publishSummaryContentDto,
    );
  }
}
