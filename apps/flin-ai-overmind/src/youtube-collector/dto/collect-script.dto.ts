import { IsOptional, IsString } from "class-validator";

export class CollectScriptDto {
  @IsString()
  videoId: string;

  @IsOptional()
  @IsString()
  langs?: string;
}
