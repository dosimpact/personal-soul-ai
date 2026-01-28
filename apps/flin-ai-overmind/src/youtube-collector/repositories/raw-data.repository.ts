import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { RawDataYoutubeVideoScript } from "../entities/raw-data-youtube-video-script.entity";

@Injectable()
export class RawDataRepository {
  constructor(
    @InjectRepository(RawDataYoutubeVideoScript)
    private readonly rawDataRepository: Repository<RawDataYoutubeVideoScript>
  ) {}

  async findByVideoId(
    video_id: string
  ): Promise<RawDataYoutubeVideoScript | null> {
    return await this.rawDataRepository.findOne({
      where: { video_id },
    });
  }

  async create(
    data: Partial<RawDataYoutubeVideoScript>
  ): Promise<RawDataYoutubeVideoScript> {
    const entity = this.rawDataRepository.create(data);
    return await this.rawDataRepository.save(entity);
  }

  async updateByVideoId(
    video_id: string,
    data: Partial<RawDataYoutubeVideoScript>
  ): Promise<RawDataYoutubeVideoScript | null> {
    await this.rawDataRepository.update({ video_id }, data);
    return await this.findByVideoId(video_id);
  }

  async createOrUpdate(
    video_id: string,
    data: Partial<RawDataYoutubeVideoScript>
  ): Promise<RawDataYoutubeVideoScript> {
    const existingData = await this.findByVideoId(video_id);

    if (existingData) {
      Object.assign(existingData, data);
      return await this.rawDataRepository.save(existingData);
    }

    const newData = this.rawDataRepository.create({
      ...data,
      video_id,
    });
    return await this.rawDataRepository.save(newData);
  }
}
