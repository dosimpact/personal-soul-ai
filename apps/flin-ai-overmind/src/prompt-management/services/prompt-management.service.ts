import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PromptManagement } from "../entities/prompt-management.entity";
import { PromptManagementDto } from "../dto/prompt-management.dto";

@Injectable()
export class PromptManagementService {
  constructor(
    @InjectRepository(PromptManagement)
    private readonly promptManagementRepository: Repository<PromptManagement>
  ) {}

  async findAll(promptVersion?: string): Promise<PromptManagement[]> {
    const queryBuilder =
      this.promptManagementRepository.createQueryBuilder("prompt_management");

    if (promptVersion) {
      queryBuilder.where("prompt_management.prompt_version = :promptVersion", {
        promptVersion,
      });
    }

    return queryBuilder
      .orderBy("prompt_management.created_at", "DESC")
      .limit(500)
      .getMany();
  }

  async upsert(
    promptManagementDto: PromptManagementDto
  ): Promise<PromptManagement> {
    // 기존 프롬프트 버전으로 조회
    // const existingPrompts = await this.findAll(
    //   promptManagementDto.prompt_version
    // );

    const existingPrompts = await this.promptManagementRepository.findOne({
      where: {
        prompt_type: promptManagementDto.prompt_type,
        prompt_version: promptManagementDto.prompt_version,
      },
    });

    if (existingPrompts) {
      const updatedPrompt = existingPrompts;
      Object.assign(updatedPrompt, promptManagementDto);
      return this.promptManagementRepository.save(updatedPrompt);
    }

    // 기존 버전이 없으면 새로 생성
    const prompt = this.promptManagementRepository.create(promptManagementDto);
    return this.promptManagementRepository.save(prompt);
  }
}
