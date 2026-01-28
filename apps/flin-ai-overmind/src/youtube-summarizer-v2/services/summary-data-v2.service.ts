import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { CreateSummaryDataV2Dto } from "../dto";
import { SummaryYoutubeVideoScriptV2 } from "../entities";
import {
  ApiResponse,
  PaginatedResponse,
  SummaryFilterOptions,
  SummaryResult,
} from "../interfaces";
import { SummaryYoutubeVideoScriptV2Repository } from "../repositories";

@Injectable()
export class SummaryDataV2Service {
  private readonly logger = new Logger(SummaryDataV2Service.name);

  constructor(
    private readonly summaryDataV2Repository: SummaryYoutubeVideoScriptV2Repository
  ) {}

  /**
   * 요약 데이터 upsert (video_id와 prompt_version이 같으면 업데이트, 아니면 생성)
   */
  async upsert(
    createDto: CreateSummaryDataV2Dto
  ): Promise<ApiResponse<SummaryResult>> {
    try {
      // prompt_version이 제공된 경우 upsert 로직 사용
      if (createDto.prompt_version) {
        const result = await this.summaryDataV2Repository.upsertBySummaryKey({
          videoId: createDto.video_id,
          promptVersion: createDto.prompt_version,
          promptType: createDto.prompt_type,
          data: createDto,
        });

        return {
          success: true,
          data: this.mapEntityToResult(result),
          message: "데이터 생성/업데이트 성공",
        };
      }

      // prompt_version이 없는 경우 기존 create 로직 사용
      const result = await this.summaryDataV2Repository.create(createDto);

      return {
        success: true,
        data: this.mapEntityToResult(result),
        message: "데이터 생성 성공",
      };
    } catch (error) {
      this.logger.error("데이터 생성 실패", error);
      throw error;
    }
  }

  /**
   * ID로 요약 데이터 조회
   */
  async findById(id: number): Promise<ApiResponse<SummaryResult>> {
    const result = await this.summaryDataV2Repository.findById(id);

    if (!result) {
      throw new NotFoundException(
        `ID ${id}에 해당하는 데이터를 찾을 수 없습니다.`
      );
    }

    return {
      success: true,
      data: this.mapEntityToResult(result),
      message: "데이터 조회 성공",
    };
  }

  /**
   * 비디오 ID로 요약 데이터 조회
   */
  async findByVideoId(
    videoId: string,
    filterOptions?: Partial<SummaryFilterOptions>
  ): Promise<ApiResponse<SummaryResult[]>> {
    const results = await this.summaryDataV2Repository.findByVideoId(
      videoId,
      filterOptions
    );

    if (!results || results.length === 0) {
      throw new NotFoundException(
        `비디오 ID ${videoId}에 해당하는 데이터를 찾을 수 없습니다.`
      );
    }

    return {
      success: true,
      data: results.map((result) => this.mapEntityToResult(result)),
      message: "데이터 조회 성공",
    };
  }

  /**
   * 필터링된 요약 데이터 목록 조회
   */
  async findAll(
    filterOptions: SummaryFilterOptions = {}
  ): Promise<ApiResponse<PaginatedResponse<SummaryResult>>> {
    try {
      const result = await this.summaryDataV2Repository.findAll(filterOptions);

      return {
        success: true,
        data: {
          items: result.items.map((item) => this.mapEntityToResult(item)),
          total: result.total,
          limit: result.limit,
          offset: result.offset,
          hasMore: result.hasMore,
        },
        message: "데이터 목록 조회 성공",
      };
    } catch (error) {
      this.logger.error("데이터 목록 조회 실패", error);
      throw error;
    }
  }

  /**
   * 비디오 ID로 요약 데이터 업데이트 (upsert)
   */
  async upsertByVideoId(
    videoId: string,
    data: CreateSummaryDataV2Dto
  ): Promise<ApiResponse<SummaryResult>> {
    try {
      const result = await this.summaryDataV2Repository.upsertByVideoId(
        videoId,
        data
      );

      return {
        success: true,
        data: this.mapEntityToResult(result),
        message: "데이터 업데이트 성공",
      };
    } catch (error) {
      this.logger.error("데이터 업데이트 실패", error);
      throw error;
    }
  }

  /**
   * 필터 옵션으로 요약 데이터 조회 (확장 가능한 필터링)
   */
  async findSummaryResultListByFilter(
    filterOptions: Partial<SummaryFilterOptions>
  ): Promise<ApiResponse<SummaryResult[]>> {
    try {
      // 필터 옵션 정규화 (문자열을 배열로 변환)
      const normalizedOptions: Partial<SummaryFilterOptions> = {
        ...filterOptions,
      };

      // videoIds 정규화
      if (normalizedOptions.videoIds) {
        if (typeof normalizedOptions.videoIds === "string") {
          normalizedOptions.videoIds = [normalizedOptions.videoIds];
        } else if (!Array.isArray(normalizedOptions.videoIds)) {
          normalizedOptions.videoIds = [];
        }
      }

      // promptTypes 정규화
      if (normalizedOptions.promptTypes) {
        if (typeof normalizedOptions.promptTypes === "string") {
          normalizedOptions.promptTypes = [normalizedOptions.promptTypes];
        } else if (!Array.isArray(normalizedOptions.promptTypes)) {
          normalizedOptions.promptTypes = [];
        }
      }

      // videoId 또는 videoIds 중 하나는 필수
      if (
        !normalizedOptions.videoId &&
        (!normalizedOptions.videoIds || normalizedOptions.videoIds.length === 0)
      ) {
        return {
          success: false,
          data: [],
          message: "videoId 또는 videoIds는 필수입니다.",
        };
      }

      const results =
        await this.summaryDataV2Repository.findByFilter(normalizedOptions);

      return {
        success: true,
        data: results.map((result) => this.mapEntityToResult(result)),
        message: "데이터 조회 성공",
      };
    } catch (error) {
      this.logger.error("필터링된 데이터 조회 실패", error);
      throw error;
    }
  }

  /**
   * 엔티티를 결과 인터페이스로 매핑
   */
  private mapEntityToResult(
    entity: SummaryYoutubeVideoScriptV2
  ): SummaryResult {
    return {
      id: entity.id,
      video_id: entity.video_id,
      title: entity.title,
      url: entity.url,
      description: entity.description,
      channel_url: entity.channel_url,
      upload_date: entity.upload_date,
      duration: entity.duration,
      view_count: entity.view_count,
      prompt_type: entity.prompt_type,
      language_code: entity.language_code,
      summary: entity.summary,
      prompt_version: entity.prompt_version,
      model: entity.model,
      created_at: entity.created_at,
      updated_at: entity.updated_at,
    };
  }
}
