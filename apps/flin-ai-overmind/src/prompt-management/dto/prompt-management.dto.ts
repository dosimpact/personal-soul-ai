import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class PromptManagementDto {
  @IsString()
  @IsNotEmpty()
  prompt_version: string;

  @IsString()
  @IsNotEmpty()
  prompt_type: string;

  @IsString()
  @IsNotEmpty()
  system_prompt: string;
}

export class PromptManagementQueryDto {
  @IsString()
  @IsOptional()
  prompt_version?: string;
}
