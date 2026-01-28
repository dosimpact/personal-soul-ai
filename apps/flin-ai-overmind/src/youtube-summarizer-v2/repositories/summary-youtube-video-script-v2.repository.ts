import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOptionsWhere, Repository } from "typeorm";
import { CreateSummaryDataV2Dto } from "../dto/create-summary-data-v2.dto";
import { UpdateSummaryDataV2Dto } from "../dto/update-summary-data-v2.dto";
import { SummaryYoutubeVideoScriptV2 } from "../entities/summary-youtube-video-script-v2.entity";
import { PaginatedResponse, SummaryFilterOptions } from "../interfaces";

@Injectable()
export class SummaryYoutubeVideoScriptV2Repository {
  constructor(
    @InjectRepository(SummaryYoutubeVideoScriptV2)
    private readonly repository: Repository<SummaryYoutubeVideoScriptV2>
  ) {}

  async create(
    createDto: CreateSummaryDataV2Dto
  ): Promise<SummaryYoutubeVideoScriptV2> {
    // upload_date가 null인 경우 undefined로 변환
    const processedDto = {
      ...createDto,
      upload_date: createDto.upload_date || undefined,
    };

    const entity = this.repository.create(processedDto);
    return await this.repository.save(entity);
  }

  async findById(id: number): Promise<SummaryYoutubeVideoScriptV2 | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findByVideoId(
    videoId: string,
    filterOptions?: Partial<SummaryFilterOptions>
  ): Promise<SummaryYoutubeVideoScriptV2[]> {
    const where: FindOptionsWhere<SummaryYoutubeVideoScriptV2> = {
      video_id: videoId,
    };

    if (filterOptions) {
      if (filterOptions.prompt_type) {
        where.prompt_type = filterOptions.prompt_type;
      }
      if (filterOptions.prompt_version) {
        where.prompt_version = filterOptions.prompt_version;
      }
      if (filterOptions.model) {
        where.model = filterOptions.model;
      }
      if (filterOptions.language_code) {
        where.language_code = filterOptions.language_code;
      }
    }

    return await this.repository.find({ where });
  }

  async findByVideoIdAndPromptVersion(
    videoId: string,
    promptVersion: string
  ): Promise<SummaryYoutubeVideoScriptV2 | null> {
    return await this.repository.findOne({
      where: {
        video_id: videoId,
        prompt_version: promptVersion,
      },
    });
  }

  async findAll(
    filterOptions: SummaryFilterOptions = {}
  ): Promise<PaginatedResponse<SummaryYoutubeVideoScriptV2>> {
    const {
      videoId,
      prompt_type,
      language_code,
      prompt_version,
      model,
      limit = 100,
      offset = 0,
      sort = "created_at",
      order = "desc",
    } = filterOptions;

    const where: FindOptionsWhere<SummaryYoutubeVideoScriptV2> = {};

    if (videoId) where.video_id = videoId;
    if (prompt_type) where.prompt_type = prompt_type;
    if (language_code) where.language_code = language_code;
    if (prompt_version) where.prompt_version = prompt_version;
    if (model) where.model = model;

    const findOptions: FindManyOptions<SummaryYoutubeVideoScriptV2> = {
      where,
      skip: offset,
      take: limit,
      order: { [sort]: order },
    };

    const [items, total] = await this.repository.findAndCount(findOptions);

    return {
      items,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    };
  }

  async update(
    id: number,
    updateDto: UpdateSummaryDataV2Dto
  ): Promise<SummaryYoutubeVideoScriptV2 | null> {
    await this.repository.update(id, updateDto);
    return await this.findById(id);
  }

  async updateByVideoId(
    videoId: string,
    updateDto: UpdateSummaryDataV2Dto
  ): Promise<SummaryYoutubeVideoScriptV2 | null> {
    // upload_date가 string인 경우 Date로 변환
    const processedDto = {
      ...updateDto,
      upload_date: updateDto.upload_date
        ? new Date(updateDto.upload_date)
        : undefined,
    };

    await this.repository.update({ video_id: videoId }, processedDto);
    const results = await this.findByVideoId(videoId);
    return results.length > 0 ? results[0] : null;
  }

  async upsertByVideoId(
    videoId: string,
    data: CreateSummaryDataV2Dto
  ): Promise<SummaryYoutubeVideoScriptV2> {
    const existingList = await this.findByVideoId(videoId);

    if (existingList && existingList.length > 0) {
      const existing = existingList[0];
      // CreateSummaryDataV2Dto를 UpdateSummaryDataV2Dto로 변환
      const updateData: UpdateSummaryDataV2Dto = {
        title: data.title,
        url: data.url,
        description: data.description,
        channel_url: data.channel_url,
        upload_date:
          data.upload_date && data.upload_date instanceof Date
            ? data.upload_date
            : undefined,
        duration: data.duration,
        view_count: data.view_count,
        prompt_type: data.prompt_type,
        language_code: data.language_code,
        summary: data.summary,
        prompt_version: data.prompt_version,
        model: data.model,
      };

      const updated = await this.update(existing.id, updateData);
      if (!updated) {
        throw new Error(`Failed to update summary data for video ${videoId}`);
      }
      return updated;
    }

    return await this.create(data);
  }

  /**
   * 요약 데이터 upsert (video_id, prompt_version, prompt_type이 같으면 업데이트, 아니면 생성)
   * @param videoId - 비디오 ID
   * @param promptVersion - 프롬프트 버전
   * @param promptType - 프롬프트 타입
   * @param data - 요약 데이터
   * @returns 요약 데이터
   */
  async upsertBySummaryKey({
    videoId,
    promptVersion,
    promptType,
    data,
  }: {
    videoId: string;
    promptVersion: string;
    promptType: string;
    data: CreateSummaryDataV2Dto;
  }): Promise<SummaryYoutubeVideoScriptV2> {
    const existing = await this.repository.findOne({
      where: {
        video_id: videoId,
        prompt_version: promptVersion,
        prompt_type: promptType,
      },
    });

    if (existing) {
      // CreateSummaryDataV2Dto를 UpdateSummaryDataV2Dto로 변환
      const updateData: UpdateSummaryDataV2Dto = {
        title: data.title,
        url: data.url,
        description: data.description,
        channel_url: data.channel_url,
        upload_date:
          data.upload_date && data.upload_date instanceof Date
            ? data.upload_date
            : undefined,
        duration: data.duration,
        view_count: data.view_count,
        prompt_type: data.prompt_type,
        language_code: data.language_code,
        summary: data.summary,
        prompt_version: data.prompt_version,
        model: data.model,
      };

      const updated = await this.update(existing.id, updateData);
      if (!updated) {
        throw new Error(
          `Failed to update summary data for video ${videoId} with prompt version ${promptVersion}`
        );
      }
      return updated;
    }

    return await this.create(data);
  }

  // Unused Hard Delete
  async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected || 0) > 0;
  }

  // Unused Hard Delete
  async deleteByVideoId(videoId: string): Promise<boolean> {
    const result = await this.repository.delete({ video_id: videoId });
    return (result.affected || 0) > 0;
  }

  /**
   * 필터 옵션으로 요약 데이터 조회 (확장 가능한 필터링)
   * @param filterOptions - 필터 옵션
   * @returns 요약 데이터 배열
   */
  async findByFilter(
    filterOptions: Partial<SummaryFilterOptions>
  ): Promise<SummaryYoutubeVideoScriptV2[]> {
    const queryBuilder = this.repository.createQueryBuilder("summary");

    const {
      videoId,
      videoIds,
      prompt_type,
      promptTypes,
      language_code,
      prompt_version,
      model,
      sort = "created_at",
      order = "desc",
      limit,
      offset,
    } = filterOptions;

    // videoId (단일) 또는 videoIds (배열) 처리
    if (videoIds && Array.isArray(videoIds) && videoIds.length > 0) {
      queryBuilder.where("summary.video_id IN (:...videoIds)", {
        videoIds,
      });
    } else if (videoId) {
      queryBuilder.where("summary.video_id = :videoId", { videoId });
    }

    // promptTypes (배열) 또는 prompt_type (단일) 처리
    if (promptTypes && Array.isArray(promptTypes) && promptTypes.length > 0) {
      queryBuilder.andWhere("summary.prompt_type IN (:...promptTypes)", {
        promptTypes,
      });
    } else if (prompt_type) {
      queryBuilder.andWhere("summary.prompt_type = :prompt_type", {
        prompt_type,
      });
    }

    // language_code 필터
    if (language_code) {
      queryBuilder.andWhere("summary.language_code = :language_code", {
        language_code,
      });
    }

    // prompt_version 필터
    if (prompt_version) {
      queryBuilder.andWhere("summary.prompt_version = :prompt_version", {
        prompt_version,
      });
    }

    // model 필터
    if (model) {
      queryBuilder.andWhere("summary.model = :model", { model });
    }

    // 정렬
    queryBuilder.orderBy(
      `summary.${sort}`,
      order.toUpperCase() as "ASC" | "DESC"
    );

    // 페이지네이션
    if (limit !== undefined) {
      queryBuilder.take(limit);
    }
    if (offset !== undefined) {
      queryBuilder.skip(offset);
    }

    return await queryBuilder.getMany();
  }
}
