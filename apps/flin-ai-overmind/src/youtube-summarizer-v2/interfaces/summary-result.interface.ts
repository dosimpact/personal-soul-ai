import { OmitType } from "@nestjs/mapped-types";
import { SummaryYoutubeVideoScriptV2 } from "../entities/summary-youtube-video-script-v2.entity";

export class SummaryResult extends OmitType(SummaryYoutubeVideoScriptV2, [
  "version",
  "updateVersion",
] as const) {}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface SummaryFilterOptions {
  videoId?: string;
  videoIds?: string[];
  prompt_type?: string;
  promptTypes?: string[];
  language_code?: string;
  prompt_version?: string;
  model?: string;
  limit?: number;
  offset?: number;
  sort?: string;
  order?: "asc" | "desc";
}
