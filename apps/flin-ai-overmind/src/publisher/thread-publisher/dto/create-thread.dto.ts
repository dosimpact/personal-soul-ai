import { IsOptional, IsString, IsArray, IsBoolean } from "class-validator";

export class CreateThreadDto {
  @IsString()
  accessToken: string;

  @IsString()
  text: string; // 스레드 텍스트 내용

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaUrls?: string[]; // 미디어 URL 배열 (이미지, 비디오 등)

  @IsOptional()
  @IsString()
  replyTo?: string; // 답글을 달 스레드 ID

  @IsOptional()
  @IsBoolean()
  isQuote?: boolean; // 인용 스레드 여부

  @IsOptional()
  @IsString()
  quotedThreadId?: string; // 인용할 스레드 ID
}
