import { IsString, IsOptional, IsArray, IsBoolean } from "class-validator";

export class PublishSummaryContentDto {
  @IsString()
  videoId: string;

  @IsString()
  promptVersionCode: string;

  @IsString()
  notionApiKey: string;

  @IsString()
  databaseId: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  summaryTypes?: string[];

  @IsOptional()
  @IsBoolean()
  usingPropertyVideoId?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyPromptVersion?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyChannelUrl?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyDuration?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyViewCount?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyCategory?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyRoleTags?: boolean;

  @IsOptional()
  @IsBoolean()
  usingPropertyCategoryTags?: boolean;
}
