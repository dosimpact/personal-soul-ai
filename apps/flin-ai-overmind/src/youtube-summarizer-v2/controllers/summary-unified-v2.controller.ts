import { Body, Controller, Post } from "@nestjs/common";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { generateSummaryV2Schema, GenerateSummaryV2Dto } from "../dto";
import { SummaryGenerateV2Service } from "../services";
import { ApiResponse, SummaryResult } from "../interfaces";

@Controller("api/v2/summary-unified")
export class SummaryUnifiedV2Controller {
  constructor(
    private readonly summaryGenerateV2Service: SummaryGenerateV2Service
  ) {}

  /**
   * YouTube 비디오 요약 생성 V2
   */
  @Post("video")
  async summaryVideo(
    @Body(new ZodValidationPipe(generateSummaryV2Schema))
    body: GenerateSummaryV2Dto
  ): Promise<ApiResponse<Record<string, SummaryResult>>> {
    return await this.summaryGenerateV2Service.summaryVideo(body);
  }
}
