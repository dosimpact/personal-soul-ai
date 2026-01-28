import { Controller, Get, Res } from "@nestjs/common";
import { Response } from "express";
import { z } from "zod";
import { OpenAIService } from "../services/openai.service";

@Controller("ai-service")
export class AIStatusController {
  constructor(private readonly openAIService: OpenAIService) {}

  @Get("status")
  async getStatus() {
    const isAPIKeyValid = await this.openAIService.validateAPIKey();
    return {
      status: isAPIKeyValid ? "connected" : "disconnected",
      message: isAPIKeyValid
        ? "OpenAI API에 연결되어 있습니다."
        : "OpenAI API 키가 설정되지 않았거나 유효하지 않습니다. 더미 응답을 사용합니다.",
      timestamp: new Date().toISOString(),
    };
  }

  @Get("stream-object-test")
  async streamObjectTest(@Res() res: Response) {
    // SSE 헤더 설정
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Cache-Control",
    });

    // 테스트용 스키마 정의
    const heroSchema = z.object({
      name: z.string(),
      class: z
        .string()
        .describe("Character class, e.g. warrior, mage, or thief."),
      description: z.string(),
    });

    try {
      // streamObject 테스트 실행
      const results = await this.openAIService.streamObject(
        "Generate 3 hero descriptions for a fantasy role playing game. Each hero should have a unique name, class, and interesting backstory.",
        heroSchema,
        (hero) => {
          // 각 히어로가 생성될 때마다 SSE로 전송
          const data = `data: ${JSON.stringify({
            type: "hero",
            data: hero,
            timestamp: new Date().toISOString(),
          })}\n\n`;
          res.write(data);
        },
        {
          model: "gpt-4-turbo",
          maxTokens: 1000,
          temperature: 0.7,
        },
      );

      // 완료 메시지 전송 (최종 결과 포함)
      const completionData = `data: ${JSON.stringify({
        type: "completion",
        message: "스트리밍 객체 생성이 완료되었습니다.",
        totalResults: results.length,
        allResults: results,
        timestamp: new Date().toISOString(),
      })}\n\n`;
      res.write(completionData);
    } catch (error) {
      // 에러 메시지 전송
      const errorData = `data: ${JSON.stringify({
        type: "error",
        message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      })}\n\n`;
      res.write(errorData);
    } finally {
      res.end();
    }
  }
}
