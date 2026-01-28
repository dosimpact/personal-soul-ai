import {
  PromptTypeEnum,
  type PromptType,
} from "@/lib/flin-overmind/prompt.entity";

// prompt.entity.ts의 PromptTypeEnum을 단일 진실 공급원으로 사용
export const PROMPT_TYPES = Object.values(
  PromptTypeEnum
) as readonly PromptType[];

export type { PromptType };

export interface PromptManagement {
  id: number;
  prompt_version: string;
  prompt_type: PromptType | null;
  system_prompt: string | null;
  created_at: string;
  updated_at: string;
  version: number;
}

export interface PromptUpsertRequest {
  prompt_version: string;
  prompt_type: PromptType;
  system_prompt: string;
}
