import { openai } from "@ai-sdk/openai";
import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "../../config/config.service";
import { generateObject, generateText, streamText, streamObject } from "ai";
import { z } from "zod";

interface GenerateOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  output?: "array" | "object";
}

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private readonly hasApiKey: boolean;

  private static defaultModel = "gpt-4.1-nano";
  private static defaultMaxTokens = 2000;
  private static defaultTemperature = 0.7;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>("OPENAI_API_KEY");
    this.hasApiKey = !!apiKey;

    if (!this.hasApiKey) {
      this.logger.warn("OPENAI_API_KEY가 설정되지 않았습니다.");
    }
  }

  /**
   * API 키가 설정되어 있는지 확인합니다.
   */
  private validateApiKey(): void {
    if (!this.hasApiKey) {
      throw new BadRequestException(
        "OpenAI API 키가 설정되지 않았습니다. OPENAI_API_KEY 환경 변수를 설정해주세요.",
      );
    }
  }

  /**
   * 옵션에서 API 파라미터를 직접 생성합니다.
   */
  private createApiParamsFromOptions(options?: GenerateOptions) {
    const model = options?.model ?? OpenAIService.defaultModel;
    const maxTokens = options?.maxTokens ?? OpenAIService.defaultMaxTokens;
    const temperature =
      options?.temperature ?? OpenAIService.defaultTemperature;

    const params: Record<string, number> = {};

    // gpt-5-nano 모델인 경우 max_completion_tokens 사용, temperature 제외
    if (model === "gpt-5-nano") {
      params.maxCompletionTokens = maxTokens;
    } else {
      // 다른 모델들은 max_tokens와 temperature 사용
      params.maxTokens = maxTokens;
      params.temperature = temperature;
    }

    return { model, params };
  }

  /**
   * 텍스트를 생성합니다.
   */
  async generateText(
    systemPrompt: string,
    userPrompt: string,
    options?: GenerateOptions,
  ): Promise<string> {
    try {
      this.validateApiKey();

      const { model, params } = this.createApiParamsFromOptions(options);

      const result = await generateText({
        model: openai(model),
        system: systemPrompt,
        prompt: userPrompt,
        ...params,
      });

      this.logger.log(`텍스트 생성 완료 (모델: ${model})`, {
        model,
        params,
        resultLength: result.text.length,
      });

      return result.text;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      this.logger.error(`OpenAI generateText API 호출 실패: ${errorMessage}`, {
        method: "generateText",
        model: options?.model ?? OpenAIService.defaultModel,
        userPromptLength: userPrompt.length,
        systemPromptLength: systemPrompt.length,
        error: errorMessage,
      });

      throw new BadRequestException(`텍스트 생성 실패: ${errorMessage}`);
    }
  }

  /**
   * 스트리밍 방식으로 텍스트를 생성합니다.
   */
  async streamText(
    systemPrompt: string,
    userPrompt: string,
    onChunk: (chunk: string) => void,
    options?: GenerateOptions,
  ): Promise<void> {
    try {
      this.validateApiKey();

      const { model, params } = this.createApiParamsFromOptions(options);

      const result = streamText({
        model: openai(model),
        system: systemPrompt,
        prompt: userPrompt,
        ...params,
      });

      for await (const delta of result.textStream) {
        onChunk(delta);
      }

      this.logger.log(`스트리밍 텍스트 생성 완료 (모델: ${model})`, {
        model,
        params,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      this.logger.error(`OpenAI streamText API 호출 실패: ${errorMessage}`, {
        method: "streamText",
        model: options?.model ?? OpenAIService.defaultModel,
        userPromptLength: userPrompt.length,
        systemPromptLength: systemPrompt.length,
        error: errorMessage,
      });

      throw new BadRequestException(
        `스트리밍 텍스트 생성 실패: ${errorMessage}`,
      );
    }
  }

  /**
   * API 키 유효성을 검증합니다.
   */
  async validateAPIKey(): Promise<boolean> {
    if (!this.hasApiKey) {
      return false;
    }

    try {
      // generateText를 사용하여 간단한 테스트
      const result = await this.generateText("Hello", "Hello", {
        model: "gpt-3.5-turbo",
        maxTokens: 10,
        temperature: 0.7,
      });

      return result.length > 0;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      this.logger.error(
        `OpenAI validateAPIKey API 호출 실패: ${errorMessage}`,
        {
          method: "validateAPIKey",
          model: "gpt-3.5-turbo",
          error: errorMessage,
        },
      );
      return false;
    }
  }

  /**
   * 구조화된 객체를 생성합니다. ( object 타입 사용 )
   */
  async generateObject<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodSchema<T>,
    options?: GenerateOptions,
  ): Promise<T> {
    try {
      this.validateApiKey();

      const { model, params } = this.createApiParamsFromOptions(options);

      const result = await generateObject({
        model: openai(model),
        system: systemPrompt,
        prompt: userPrompt,
        schema,
        ...params,
        temperature: 1,
        // @ts-ignore
        output: options?.output ?? "object",
      });

      this.logger.log(`객체 생성 완료 (모델: ${model})`, {
        model,
        params,
        schema: schema.description,
      });

      return result.object;
    } catch (error) {
      console.error(error);

      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      this.logger.error(
        `OpenAI generateObject API 호출 실패: ${errorMessage}`,
        {
          method: "generateObject",
          model: options?.model ?? OpenAIService.defaultModel,
          schemaName: schema.description || "Unknown schema",
          userPromptLength: userPrompt.length,
          systemPromptLength: systemPrompt.length,
          error: errorMessage,
        },
      );

      throw new BadRequestException(`객체 생성 실패: ${errorMessage}`);
    }
  }

  /**
   * 스트리밍 방식으로 구조화된 객체를 생성합니다.
   */
  async streamObject<T>(
    prompt: string,
    schema: z.ZodSchema<T>,
    onElement: (element: T) => void,
    options?: GenerateOptions,
  ): Promise<T[]> {
    try {
      this.validateApiKey();

      const { model, params } = this.createApiParamsFromOptions(options);

      const { elementStream } = streamObject({
        model: openai(model),
        output: "array",
        schema,
        prompt,
        ...params,
      });

      const results: T[] = [];

      for await (const element of elementStream) {
        results.push(element);
        onElement(element);
      }

      this.logger.log(`스트리밍 객체 생성 완료 (모델: ${model})`, {
        model,
        params,
        schema: schema.description,
        totalElements: results.length,
      });

      return results;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      this.logger.error(`OpenAI streamObject API 호출 실패: ${errorMessage}`, {
        method: "streamObject",
        model: options?.model ?? OpenAIService.defaultModel,
        schemaName: schema.description || "Unknown schema",
        promptLength: prompt.length,
        error: errorMessage,
      });

      throw new BadRequestException(`스트리밍 객체 생성 실패: ${errorMessage}`);
    }
  }
}
