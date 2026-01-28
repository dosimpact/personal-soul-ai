import { Body, Controller, Get, Post, Query } from "@nestjs/common";
import { CreatePageDto } from "./dto/create-page.dto";
import { NotionPageResponse } from "./interfaces/notion-page.interface";
import { NotionPublisherService } from "./notion-publisher.service";

@Controller("notion-publisher")
export class NotionPublisherController {
  constructor(
    private readonly notionPublisherService: NotionPublisherService,
  ) {}

  @Get("get-database-list")
  async getDatabaseList(
    @Query("notionApiKey") notionApiKey: string,
  ): Promise<any> {
    return this.notionPublisherService.getDatabaseList({ notionApiKey });
  }

  @Post("create-page")
  async createPage(
    @Body() createPageDto: CreatePageDto,
  ): Promise<NotionPageResponse> {
    return this.notionPublisherService.createPage(createPageDto);
  }
}
