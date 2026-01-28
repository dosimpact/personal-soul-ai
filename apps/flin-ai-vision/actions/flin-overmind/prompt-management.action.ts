"use server";
import "server-only";
import type {
  PromptManagement,
  PromptUpsertRequest,
} from "@/lib/flin-overmind/prompt.entity";
import { flinOvermindClient } from "@/lib/flin-overmind/endpoint";

/**
 * 모든 프롬프트 조회
 * GET /prompt-management
 */
export async function getAllPrompts(
  promptVersion?: string
): Promise<PromptManagement[]> {
  try {
    const response = await flinOvermindClient.get("/prompt-management", {
      params: promptVersion ? { prompt_version: promptVersion } : {},
    });
    const data = response.data;
    return data;
  } catch (error) {
    console.error("프롬프트 조회 중 오류 발생:", error);
    throw error;
  }
}

/**
 * 프롬프트 Upsert (생성 또는 업데이트)
 * PUT /prompt-management/upsert
 */
export async function upsertPrompt(
  prompt: PromptUpsertRequest
): Promise<PromptManagement> {
  try {
    const response = await flinOvermindClient.put(
      "/prompt-management/upsert",
      prompt
    );
    const result = response.data;

    // 캐시 무효화
    // revalidatePath("/admin-v2/prompt-management");

    return result;
  } catch (error) {
    console.error("프롬프트 upsert 중 오류 발생:", error);
    throw error;
  }
}
