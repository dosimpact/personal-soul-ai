import { Controller, Get, Put, Body, Query } from "@nestjs/common";
import { PromptManagementService } from "../services/prompt-management.service";
import { PromptManagement } from "../entities/prompt-management.entity";
import {
  PromptManagementQueryDto,
  PromptManagementDto,
} from "../dto/prompt-management.dto";

@Controller("prompt-management")
export class PromptManagementController {
  constructor(
    private readonly promptManagementService: PromptManagementService
  ) {}

  @Get()
  async findAll(
    @Query() query: PromptManagementQueryDto
  ): Promise<PromptManagement[]> {
    return this.promptManagementService.findAll(query.prompt_version);
  }

  @Put("upsert")
  async upsert(
    @Body() promptManagementDto: PromptManagementDto
  ): Promise<PromptManagement> {
    return this.promptManagementService.upsert(promptManagementDto);
  }
}
