import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { CreateRawYoutubeVideoDto } from "../dto/create-raw-youtube-video.dto";
import { UpdateRawYoutubeVideoDto } from "../dto/update-raw-youtube-video.dto";
import { RawYoutubeVideo } from "../entities/raw-youtube-video.entity";

@Injectable()
export class RawYoutubeVideoRepository {
  private readonly logger = new Logger(RawYoutubeVideoRepository.name);

  constructor(
    @InjectRepository(RawYoutubeVideo)
    private readonly rawYoutubeVideoRepository: Repository<RawYoutubeVideo>
  ) {}

  async create(
    createRawYoutubeVideoDto: CreateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo> {
    const rawVideo = this.rawYoutubeVideoRepository.create(
      createRawYoutubeVideoDto
    );

    return await this.rawYoutubeVideoRepository.save(rawVideo);
  }

  async createOrUpdate(
    videoId: string,
    createRawYoutubeVideoDto: CreateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo> {
    const rawVideo = await this.findByVideoId(videoId);

    if (rawVideo) {
      Object.assign(rawVideo, createRawYoutubeVideoDto);
      return await this.rawYoutubeVideoRepository.save(rawVideo);
    }

    const newRawVideo = this.rawYoutubeVideoRepository.create({
      ...createRawYoutubeVideoDto,
      video_id: videoId,
    });
    return await this.rawYoutubeVideoRepository.save(newRawVideo);
  }

  async findAll(): Promise<RawYoutubeVideo[]> {
    return await this.rawYoutubeVideoRepository.find({
      order: { created_at: "DESC" },
    });
  }

  async findNotCollected(): Promise<RawYoutubeVideo[]> {
    return await this.rawYoutubeVideoRepository.find({
      where: { script_collected: false },
      order: { created_at: "DESC" },
    });
  }

  async findCollected(): Promise<RawYoutubeVideo[]> {
    return await this.rawYoutubeVideoRepository.find({
      where: { script_collected: true },
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number): Promise<RawYoutubeVideo> {
    const rawVideo = await this.rawYoutubeVideoRepository.findOne({
      where: { id },
    });
    if (!rawVideo) {
      throw new NotFoundException(`Raw youtube video with ID ${id} not found`);
    }
    return rawVideo;
  }

  async findByVideoId(videoId: string): Promise<RawYoutubeVideo | null> {
    return await this.rawYoutubeVideoRepository.findOne({
      where: { video_id: videoId },
    });
  }

  /**
   * 여러 비디오 ID로 비디오 정보를 일괄 조회
   * @param videoIds YouTube 비디오 ID 배열 (중복 자동 제거)
   * @param preserveOrder 입력 배열의 순서를 보장할지 여부 (기본값: false)
   * @returns 비디오 정보 배열
   *
   * @example
   * // 기본 사용 (순서 보장 안 함)
   * const videos = await repository.findByVideoIds(['id1', 'id2', 'id3']);
   *
   * // 순서 보장 (성능 약간 저하)
   * const videos = await repository.findByVideoIds(['id1', 'id2', 'id3'], true);
   */
  async findByVideoIds(videoIds: string[]): Promise<RawYoutubeVideo[]> {
    // 빈 배열 처리
    if (!videoIds || videoIds.length === 0) {
      return [];
    }

    const uniqueVideoIds = [...new Set(videoIds)];

    // PostgreSQL IN 절 제한 고려 (일반적으로 1000개 이하 권장) 큰 배열의 경우 배치 처리 고려 필요
    if (uniqueVideoIds.length > 1_000) {
      // TODO: 배치 처리로 나누어 조회하는 로직 추가 고려
      // 현재는 경고만 하고 진행
      this.logger.warn(
        `큰 배열 조회: ${uniqueVideoIds.length}개. 성능 저하 가능성 있음.`
      );
    }

    // DB 조회
    const videos = await this.rawYoutubeVideoRepository.find({
      where: { video_id: In(uniqueVideoIds) },
    });

    // 순서 보장이 필요한 경우
    if (true) {
      // 입력 배열 순서대로 정렬
      const videoMap = new Map(videos.map((v) => [v.video_id, v]));
      return uniqueVideoIds
        .map((id) => videoMap.get(id))
        .filter((v): v is RawYoutubeVideo => v !== undefined);
    }

    return videos;
  }

  async findByChannelUrl(channelUrl: string): Promise<RawYoutubeVideo[]> {
    return await this.rawYoutubeVideoRepository.find({
      where: { channel_url: channelUrl },
      order: { created_at: "DESC" },
    });
  }

  async update(
    id: number,
    updateRawYoutubeVideoDto: UpdateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo> {
    const rawVideo = await this.findOne(id);
    Object.assign(rawVideo, updateRawYoutubeVideoDto);
    return await this.rawYoutubeVideoRepository.save(rawVideo);
  }

  async updateByVideoId(
    videoId: string,
    updateRawYoutubeVideoDto: UpdateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo | null> {
    const rawVideo = await this.findByVideoId(videoId);
    if (!rawVideo) {
      return null;
    }
    Object.assign(rawVideo, updateRawYoutubeVideoDto);
    return await this.rawYoutubeVideoRepository.save(rawVideo);
  }

  async remove(id: number): Promise<void> {
    const rawVideo = await this.findOne(id);
    await this.rawYoutubeVideoRepository.remove(rawVideo);
  }

  async removeByVideoId(videoId: string): Promise<void> {
    const rawVideo = await this.findByVideoId(videoId);
    if (!rawVideo) {
      throw new NotFoundException(
        `Raw youtube video with video ID ${videoId} not found`
      );
    }
    await this.rawYoutubeVideoRepository.remove(rawVideo);
  }

  async markAsCollected(
    videoId: string,
    success = true,
    failureReason?: string
  ): Promise<RawYoutubeVideo | null> {
    const rawVideo = await this.findByVideoId(videoId);
    if (!rawVideo) {
      return null;
    }
    rawVideo.script_collected = true;
    rawVideo.script_collection_success = success;
    if (failureReason) {
      rawVideo.script_collection_failure_reason = failureReason;
    }
    rawVideo.last_script_collection_attempt = new Date();
    return await this.rawYoutubeVideoRepository.save(rawVideo);
  }

  async bulkCreate(
    videos: CreateRawYoutubeVideoDto[]
  ): Promise<RawYoutubeVideo[]> {
    const rawVideos = this.rawYoutubeVideoRepository.create(videos);
    return await this.rawYoutubeVideoRepository.save(rawVideos);
  }
}
