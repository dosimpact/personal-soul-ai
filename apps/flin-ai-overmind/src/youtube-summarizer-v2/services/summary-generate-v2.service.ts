import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { OpenAIService } from "../../ai/services/openai.service";
import { YoutubeScriptService } from "../../youtube-collector/services/youtube-script.service";
import { PromptManagementService } from "../../prompt-management";
import { SummaryYoutubeVideoScriptV2Repository } from "../repositories";
import { GenerateSummaryV2Dto } from "../dto";
import { CreateSummaryDataV2Dto } from "../dto/create-summary-data-v2.dto";
import { summaryAction } from "../constants/summary-action";
import { ApiResponse, SummaryResult } from "../interfaces";
import { SummaryYoutubeVideoScriptV2 } from "../entities";
import { RawDataYoutubeVideoScript as RawDataEntity } from "../../youtube-collector/entities/raw-data-youtube-video-script.entity";
import { parseDateStringToDate } from "src/common/utils/date-utils";

@Injectable()
export class SummaryGenerateV2Service {
  private readonly logger = new Logger(SummaryGenerateV2Service.name);

  constructor(
    private readonly summaryDataV2Repository: SummaryYoutubeVideoScriptV2Repository,
    private readonly youtubeScriptService: YoutubeScriptService,
    private readonly openAIService: OpenAIService,
    private readonly promptManagementService: PromptManagementService
  ) {}

  /**
   * YouTube 비디오 요약 생성 V2
   * @param generateDto - 요약 생성 요청 데이터
   * @returns 액션별 요약 결과
   */
  async summaryVideo(
    generateDto: GenerateSummaryV2Dto
  ): Promise<ApiResponse<Record<string, SummaryResult>>> {
    const {
      video_id,
      action,
      promptVersionCode,
      model = "gpt-4.1-nano",
    } = generateDto;

    this.logger.log(
      `Processing video ${video_id} with actions: ${action.join(", ")}`
    );

    try {
      // Raw 데이터 조회
      const rawData = await this.getRawData(video_id);
      if (!rawData) {
        throw new BadRequestException(
          `비디오 ID ${video_id}에 대한 원본 데이터를 찾을 수 없습니다.`
        );
      }

      // 요약 액션 실행
      const summaryResults = await this.executeSummaryActions(
        rawData,
        action as string[],
        promptVersionCode,
        model
      );

      return {
        success: true,
        data: summaryResults,
        message: "요약이 성공적으로 생성되었습니다",
      };
    } catch (error) {
      this.logger.error(`요약 생성 실패: ${video_id}`, error);
      throw error;
    }
  }

  /**
   * Raw 데이터 조회
   */
  private async getRawData(videoId: string): Promise<RawDataEntity | null> {
    return await this.youtubeScriptService.getRawDataByVideoId(videoId);
  }

  /**
   * 요약 액션 실행
   */
  private async executeSummaryActions(
    rawData: RawDataEntity,
    actions: string[],
    promptVersionCode: string,
    model: string
  ): Promise<Record<string, SummaryResult>> {
    try {
      // Promise.all을 사용하여 모든 액션을 병렬로 실행
      const summaryPromises = actions.map((action) =>
        this.executeSummaryAction(rawData, action, promptVersionCode, model)
      );

      const results = await Promise.allSettled(summaryPromises);

      // 액션별 결과를 Record로 구성
      const summaryResults: Record<string, SummaryResult> = {};
      const errors: string[] = [];

      results.forEach((result, index) => {
        const action = actions[index];

        if (result.status === "fulfilled") {
          summaryResults[action] = result.value;
        } else {
          errors.push(`${action}: ${String(result.reason)}`);
        }
      });

      // 일부 액션만 실패한 경우 경고 로그
      if (errors.length > 0) {
        this.logger.warn(`일부 요약 액션이 실패했습니다: ${errors.join(", ")}`);
      }

      return summaryResults;
    } catch (error) {
      this.logger.error("요약 액션 실행 실패", error);
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  /**
   * 요약 액션 실행
   */
  private async executeSummaryAction(
    rawData: RawDataEntity,
    action: string,
    promptVersionCode: string,
    model: string = "gpt-4.1-nano"
  ): Promise<SummaryResult> {
    try {
      const script = rawData.text_only_ko || rawData.text_only_en;

      if (!script) {
        throw new BadRequestException(
          `비디오 ${rawData.video_id}에 대한 스크립트 데이터가 없습니다.`
        );
      }

      // AI를 통한 요약 생성
      const summary = await this.generateSummaryWithAI(
        script,
        action,
        promptVersionCode,
        model
      );

      const summaryData: CreateSummaryDataV2Dto = {
        video_id: rawData.video_id,
        title: rawData.title,
        url: rawData.url,
        description: rawData.description,
        channel_url: rawData.channel_url,
        duration: rawData.duration,
        view_count: rawData.view_count,
        prompt_type: action,
        language_code: "ko",
        summary,
        prompt_version: promptVersionCode,
        model,
        upload_date: rawData.upload_date
          ? parseDateStringToDate(rawData.upload_date)
          : null,
      };

      // const result = await this.summaryDataV2Repository.create(summaryData);

      const result = await this.summaryDataV2Repository.upsertBySummaryKey({
        videoId: rawData.video_id,
        promptVersion: promptVersionCode,
        promptType: action,
        data: summaryData,
      });

      this.logger.log(`Summary data created: ${summaryData.upload_date}`);

      return this.mapEntityToResult(result);
    } catch (error) {
      this.logger.error(`요약 액션 ${action} 실행 실패`, error);
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  /**
   * AI를 통한 요약 생성
   */
  private async generateSummaryWithAI(
    script: string,
    action: string,
    promptVersionCode?: string,
    model?: string
  ): Promise<string> {
    try {
      // 프롬프트 관리 시스템에서 프롬프트 조회
      let systemPrompt = this.getDefaultSystemPrompt(action);
      const userPrompt = this.getDefaultUserPrompt(action);

      if (promptVersionCode) {
        const promptData =
          await this.promptManagementService.findAll(promptVersionCode);
        const actionPrompt = promptData.find((p) => p.prompt_type === action);

        if (actionPrompt) {
          systemPrompt = actionPrompt.system_prompt || systemPrompt;
          // userPrompt는 기본값 사용 (프롬프트 관리 엔티티에 user_prompt 필드가 없음)
        }
      }

      // OpenAI 서비스를 통한 요약 생성
      const summary = await this.openAIService.generateText(
        systemPrompt,
        `${userPrompt}\n\n스크립트 내용:\n${script}`,
        {
          model,
          maxTokens: 2000,
          temperature: 0.7,
        }
      );

      this.logger.log(
        `요약 생성 완료 - 액션: ${action}, 모델: ${model || "default"}`
      );
      return summary;
    } catch (error) {
      this.logger.error(`AI 요약 생성 실패 - 액션: ${action}`, error);
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new BadRequestException(`요약 생성 실패: ${errorMessage}`);
    }
  }

  /**
   * 액션별 기본 시스템 프롬프트 반환
   */
  private getDefaultSystemPrompt(action: string): string {
    const prompts: Record<string, string> = {
      [summaryAction.summaryGeneral]:
        "당신은 YouTube 비디오 스크립트를 분석하여 핵심 내용을 요약하는 전문가입니다. 주요 포인트와 중요한 정보를 명확하고 간결하게 정리해주세요.",

      [summaryAction.summary3line]:
        "당신은 YouTube 비디오 스크립트를 3줄로 요약하는 전문가입니다. 각 줄은 핵심 내용을 담고 있어야 하며, 전체적인 흐름을 파악할 수 있도록 작성해주세요.",

      [summaryAction.summaryArticle]:
        "당신은 YouTube 비디오 스크립트를 기사 형태로 요약하는 전문가입니다. 제목, 부제목, 본문으로 구성된 구조화된 기사를 작성해주세요.",

      [summaryAction.summaryQnA]:
        "당신은 YouTube 비디오 스크립트를 바탕으로 질문과 답변 형태로 요약하는 전문가입니다. 시청자들이 궁금해할 만한 질문들을 만들고 스크립트 내용을 바탕으로 답변해주세요.",

      [summaryAction.summaryVideoTagRoles]:
        "당신은 YouTube 비디오 스크립트를 분석하여 역할별 태그를 생성하는 전문가입니다. 비디오에서 언급되는 주요 역할이나 직업을 식별하고 태그로 정리해주세요.",

      [summaryAction.summaryVideoTagCategories]:
        "당신은 YouTube 비디오 스크립트를 분석하여 카테고리별 태그를 생성하는 전문가입니다. 비디오의 주제와 관련된 카테고리를 식별하고 태그로 정리해주세요.",
    };

    return prompts[action] || prompts[summaryAction.summaryGeneral];
  }

  /**
   * 액션별 기본 사용자 프롬프트 반환
   */
  private getDefaultUserPrompt(action: string): string {
    const prompts: Record<string, string> = {
      [summaryAction.summaryGeneral]:
        "다음 YouTube 비디오 스크립트를 읽고 핵심 내용을 요약해주세요:",

      [summaryAction.summary3line]:
        "다음 YouTube 비디오 스크립트를 읽고 3줄로 요약해주세요. 각 줄은 핵심 내용을 담고 있어야 합니다:",

      [summaryAction.summaryArticle]:
        "다음 YouTube 비디오 스크립트를 읽고 기사 형태로 요약해주세요. 제목, 부제목, 본문으로 구성해주세요:",

      [summaryAction.summaryQnA]:
        "다음 YouTube 비디오 스크립트를 읽고 질문과 답변 형태로 요약해주세요. 시청자들이 궁금해할 만한 질문들을 만들고 답변해주세요:",

      [summaryAction.summaryVideoTagRoles]:
        "다음 YouTube 비디오 스크립트를 읽고 언급되는 주요 역할이나 직업을 태그로 정리해주세요:",

      [summaryAction.summaryVideoTagCategories]:
        "다음 YouTube 비디오 스크립트를 읽고 비디오의 주제와 관련된 카테고리를 태그로 정리해주세요:",
    };

    return prompts[action] || prompts[summaryAction.summaryGeneral];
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
