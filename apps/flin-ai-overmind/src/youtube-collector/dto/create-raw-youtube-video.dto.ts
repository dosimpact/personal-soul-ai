import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from "class-validator";
import type { RawYoutubeVideo } from "../entities/raw-youtube-video.entity";
import type { YoutubeVideoInfo } from "../services/youtube-video-info.service";

export class CreateRawYoutubeVideoDto {
  @IsString()
  video_id: string;

  @IsString()
  title: string;

  @IsUrl()
  url: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  upload_date?: string;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsOptional()
  @IsNumber()
  view_count?: number;

  @IsString()
  channel_url: string;

  @IsOptional()
  @IsString()
  channel?: string;

  @IsOptional()
  @IsString()
  channel_id?: string;

  @IsOptional()
  @IsNumber()
  channel_follower_count?: number;

  @IsOptional()
  @IsString()
  uploader_url?: string;

  @IsOptional()
  @IsBoolean()
  script_collected?: boolean;

  @IsOptional()
  @IsBoolean()
  script_collection_success?: boolean;

  @IsOptional()
  @IsString()
  script_collection_failure_reason?: string;

  @IsOptional()
  last_script_collection_attempt?: Date;

  @IsOptional()
  @IsString()
  title_ko_kr?: string;

  /**
   * YoutubeVideoInfo에서 CreateRawYoutubeVideoDto를 생성하는 팩토리 메서드
   * @param videoInfo YoutubeVideoInfo 객체
   * @returns CreateRawYoutubeVideoDto 인스턴스
   *
   * @example
   * const videoData = CreateRawYoutubeVideoDto.of(videoInfo);
   */
  static of(videoInfo: YoutubeVideoInfo): CreateRawYoutubeVideoDto;
  /**
   * RawYoutubeVideo 엔티티에서 YoutubeVideoInfo를 생성하는 팩토리 메서드
   * @param rawVideo RawYoutubeVideo 엔티티
   * @returns YoutubeVideoInfo 객체
   *
   * @example
   * const videoInfo = CreateRawYoutubeVideoDto.of(rawVideo);
   */
  static of(rawVideo: RawYoutubeVideo): YoutubeVideoInfo;
  static of(
    videoInfoOrRawVideo: YoutubeVideoInfo | RawYoutubeVideo
  ): CreateRawYoutubeVideoDto | YoutubeVideoInfo {
    // RawYoutubeVideo인지 확인 (video_id 속성이 있는지로 판단)
    if ("video_id" in videoInfoOrRawVideo && "id" in videoInfoOrRawVideo) {
      // RawYoutubeVideo 엔티티인 경우 YoutubeVideoInfo로 변환
      const rawVideo = videoInfoOrRawVideo as RawYoutubeVideo;
      return {
        video_id: rawVideo.video_id,
        title: rawVideo.title,
        url: rawVideo.url,
        description: rawVideo.description || null,
        upload_date: rawVideo.upload_date || null,
        duration: rawVideo.duration || null,
        view_count: rawVideo.view_count || null,
        channel_url: rawVideo.channel_url,
        channel: rawVideo.channel,
        channel_id: rawVideo.channel_id || null,
        channel_follower_count: rawVideo.channel_follower_count || null,
        uploader_url: rawVideo.uploader_url || null,
        title_ko_kr: rawVideo.title_ko_kr || null,
      };
    }
    // YoutubeVideoInfo인 경우 CreateRawYoutubeVideoDto로 변환
    const videoInfo = videoInfoOrRawVideo as YoutubeVideoInfo;
    return {
      video_id: videoInfo.video_id,
      title: videoInfo.title,
      url: videoInfo.url,
      description: videoInfo.description ?? "",
      upload_date: videoInfo.upload_date ?? "",
      duration: videoInfo.duration ?? 0,
      view_count: videoInfo.view_count ?? 0,
      channel_url: videoInfo.channel_url,
      channel: videoInfo.channel ?? "",
      channel_id: videoInfo.channel_id ?? "",
      channel_follower_count: videoInfo.channel_follower_count ?? 0,
      uploader_url: videoInfo.uploader_url ?? "",
      title_ko_kr: videoInfo.title_ko_kr ?? undefined,
    };
  }
}
