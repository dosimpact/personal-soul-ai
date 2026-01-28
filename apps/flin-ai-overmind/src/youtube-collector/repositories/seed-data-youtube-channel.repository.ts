import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateSeedDataYoutubeChannelDto } from "../dto/create-seed-data-youtube-channel.dto";
import { UpdateSeedDataYoutubeChannelDto } from "../dto/update-seed-data-youtube-channel.dto";
import { SeedDataYoutubeChannel } from "../entities/seed-data-youtube-channel.entity";

@Injectable()
export class SeedDataYoutubeChannelRepository {
  constructor(
    @InjectRepository(SeedDataYoutubeChannel)
    private readonly seedDataYoutubeChannelRepository: Repository<SeedDataYoutubeChannel>
  ) {}

  async create(
    createSeedDataYoutubeChannelDto: CreateSeedDataYoutubeChannelDto
  ): Promise<SeedDataYoutubeChannel> {
    const seedData = this.seedDataYoutubeChannelRepository.create(
      createSeedDataYoutubeChannelDto
    );
    return await this.seedDataYoutubeChannelRepository.save(seedData);
  }

  async findAll(): Promise<SeedDataYoutubeChannel[]> {
    return await this.seedDataYoutubeChannelRepository.find({
      order: { created_at: "DESC" },
    });
  }

  async findActive(): Promise<SeedDataYoutubeChannel[]> {
    return await this.seedDataYoutubeChannelRepository.find({
      where: { is_active: true },
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number): Promise<SeedDataYoutubeChannel> {
    const seedData = await this.seedDataYoutubeChannelRepository.findOne({
      where: { id },
    });
    if (!seedData) {
      throw new NotFoundException(
        `Seed data youtube channel with ID ${id} not found`
      );
    }
    return seedData;
  }

  async findByChannelUrl(
    channelUrl: string
  ): Promise<SeedDataYoutubeChannel | null> {
    return await this.seedDataYoutubeChannelRepository.findOne({
      where: { channel_url: channelUrl },
    });
  }

  async update(
    id: number,
    updateSeedDataYoutubeChannelDto: UpdateSeedDataYoutubeChannelDto
  ): Promise<SeedDataYoutubeChannel> {
    const seedData = await this.findOne(id);
    Object.assign(seedData, updateSeedDataYoutubeChannelDto);
    return await this.seedDataYoutubeChannelRepository.save(seedData);
  }

  async updateByChannelUrl(
    channelUrl: string,
    updateSeedDataYoutubeChannelDto: UpdateSeedDataYoutubeChannelDto
  ): Promise<SeedDataYoutubeChannel | null> {
    const seedData = await this.findByChannelUrl(channelUrl);
    if (!seedData) {
      return null;
    }
    Object.assign(seedData, updateSeedDataYoutubeChannelDto);
    return await this.seedDataYoutubeChannelRepository.save(seedData);
  }

  async remove(id: number): Promise<void> {
    const seedData = await this.findOne(id);
    await this.seedDataYoutubeChannelRepository.remove(seedData);
  }

  async removeByChannelUrl(channelUrl: string): Promise<void> {
    const seedData = await this.findByChannelUrl(channelUrl);
    if (!seedData) {
      throw new NotFoundException(
        `Seed data youtube channel with channel URL ${channelUrl} not found`
      );
    }
    await this.seedDataYoutubeChannelRepository.remove(seedData);
  }

  async createOrUpdate(
    channelUrl: string,
    createSeedDataYoutubeChannelDto: CreateSeedDataYoutubeChannelDto
  ): Promise<SeedDataYoutubeChannel> {
    const existingData = await this.findByChannelUrl(channelUrl);
    if (existingData) {
      const updated = await this.updateByChannelUrl(
        channelUrl,
        createSeedDataYoutubeChannelDto
      );
      return updated || existingData;
    }
    return await this.create(createSeedDataYoutubeChannelDto);
  }

  async toggleActive(id: number): Promise<SeedDataYoutubeChannel> {
    const seedData = await this.findOne(id);
    seedData.is_active = !seedData.is_active;
    return await this.seedDataYoutubeChannelRepository.save(seedData);
  }
}
