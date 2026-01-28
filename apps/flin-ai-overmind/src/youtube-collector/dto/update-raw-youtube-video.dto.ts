import { PartialType } from "@nestjs/mapped-types";
import { CreateRawYoutubeVideoDto } from "./create-raw-youtube-video.dto";

export class UpdateRawYoutubeVideoDto extends PartialType(
  CreateRawYoutubeVideoDto
) {}
