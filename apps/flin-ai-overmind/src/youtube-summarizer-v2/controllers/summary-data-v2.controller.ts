import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import {
  CreateSummaryDataV2Dto,
  UpdateSummaryDataV2Dto,
  createSummaryDataV2Schema,
  updateSummaryDataV2Schema,
} from "../dto";
import {
  ApiResponse,
  PaginatedResponse,
  SummaryFilterOptions,
  SummaryResult,
} from "../interfaces";
import { SummaryDataV2Service } from "../services";

@Controller("api/v2/summary-data")
export class SummaryDataV2Controller {
  constructor(private readonly summaryDataV2Service: SummaryDataV2Service) {}

  /**
   * 모든 요약 데이터 조회 (필터링 및 페이지네이션 지원)
   */
  @Get()
  async findAll(
    @Query() query: SummaryFilterOptions,
  ): Promise<ApiResponse<PaginatedResponse<SummaryResult>>> {
    return await this.summaryDataV2Service.findAll(query);
  }

  /**
   * ID로 요약 데이터 조회
   */
  @Get(":id")
  async findOne(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<ApiResponse<SummaryResult>> {
    return await this.summaryDataV2Service.findById(id);
  }

  /**
   * 비디오 ID로 요약 데이터 조회
   */
  @Get("video/:videoId")
  async findByVideoId(
    @Param("videoId") videoId: string,
    @Query() query: Partial<SummaryFilterOptions>,
  ): Promise<ApiResponse<SummaryResult[]>> {
    return await this.summaryDataV2Service.findByVideoId(videoId, query);
  }

  /**
   * 비디오 ID 배열과 프롬프트 타입 배열로 요약 데이터 검색
   * @param body - 필터 옵션 (videoIds: 필수, promptTypes: 선택)
   * @returns 요약 데이터 배열
   */
  @Post("video/search")
  async getSummaryResultListByFilter(
    @Body() body: Partial<SummaryFilterOptions>,
  ): Promise<ApiResponse<SummaryResult[]>> {
    return await this.summaryDataV2Service.findSummaryResultListByFilter(body);
  }

  /**
   * 요약 데이터 upsert (video_id와 prompt_version이 같으면 업데이트, 아니면 생성)
   */
  @Post()
  async upsert(
    @Body(new ZodValidationPipe(createSummaryDataV2Schema))
    createDto: CreateSummaryDataV2Dto,
  ): Promise<ApiResponse<SummaryResult>> {
    return await this.summaryDataV2Service.upsert(createDto);
  }

  /**
   * 비디오 ID로 요약 데이터 업데이트 (upsert)
   */
  @Put("video/:videoId")
  async upsertByVideoId(
    @Param("videoId") videoId: string,
    @Body(new ZodValidationPipe(updateSummaryDataV2Schema))
    updateDto: UpdateSummaryDataV2Dto,
  ): Promise<ApiResponse<SummaryResult>> {
    // UpdateSummaryDataV2Dto를 CreateSummaryDataV2Dto로 변환
    const createDto: CreateSummaryDataV2Dto = {
      video_id: videoId,
      prompt_type: updateDto.prompt_type || "general",
      language_code: updateDto.language_code || "ko",
      title: updateDto.title,
      url: updateDto.url,
      description: updateDto.description,
      channel_url: updateDto.channel_url,
      upload_date: updateDto.upload_date || null,
      duration: updateDto.duration,
      view_count: updateDto.view_count,
      summary: updateDto.summary,
      prompt_version: updateDto.prompt_version,
      model: updateDto.model,
    };

    return await this.summaryDataV2Service.upsertByVideoId(videoId, createDto);
  }
}
