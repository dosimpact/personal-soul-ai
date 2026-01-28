import { IsBoolean, IsOptional, IsUrl } from "class-validator";

export class CreateSeedDataYoutubeChannelDto {
  @IsUrl()
  channel_url: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
