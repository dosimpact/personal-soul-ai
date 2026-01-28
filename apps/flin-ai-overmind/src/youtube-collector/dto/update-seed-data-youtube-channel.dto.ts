import { PartialType } from "@nestjs/mapped-types";
import { CreateSeedDataYoutubeChannelDto } from "./create-seed-data-youtube-channel.dto";

export class UpdateSeedDataYoutubeChannelDto extends PartialType(
  CreateSeedDataYoutubeChannelDto
) {}
