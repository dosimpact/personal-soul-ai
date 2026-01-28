import { IsArray, IsOptional, IsString } from "class-validator";

export class CreatePostDto {
  @IsString()
  ghostApiKey: string;

  @IsString()
  ghostUrl: string;

  @IsString()
  title: string;

  @IsString()
  content: string; // 마크다운 형태의 콘텐츠

  @IsOptional()
  @IsString()
  status?: string; // draft, published

  @IsOptional()
  @IsString()
  featureImage?: string; // 대표 이미지 URL

  @IsOptional()
  @IsString()
  customExcerpt?: string; // 커스텀 요약

  @IsOptional()
  @IsString()
  metaTitle?: string; // SEO 메타 제목

  @IsOptional()
  @IsString()
  metaDescription?: string; // SEO 메타 설명

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[]; // 태그 배열
}
