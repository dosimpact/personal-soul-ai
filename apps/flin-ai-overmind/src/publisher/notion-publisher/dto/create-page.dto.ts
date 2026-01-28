import { IsArray, IsObject, IsOptional, IsString } from "class-validator";

export class CreatePageDto {
  @IsString()
  notionApiKey: string;

  @IsString()
  databaseId: string;

  @IsString()
  title: string;

  @IsString()
  content: string; // 마크다운 형태의 콘텐츠

  @IsOptional()
  @IsString()
  icon?: string; // 페이지 아이콘 (이모지 또는 URL)

  @IsOptional()
  @IsString()
  coverImage?: string; // 페이지 커버 이미지 URL

  @IsOptional()
  @IsObject()
  properties?: Record<string, unknown>; // 추가 속성들

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[]; // 태그 배열
}
