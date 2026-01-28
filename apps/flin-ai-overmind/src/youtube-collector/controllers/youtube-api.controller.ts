import {
  Controller,
  Get,
  Query,
  Param,
  Logger,
  BadRequestException,
} from "@nestjs/common";
import { YoutubeApiService, YoutubeVideo } from "../services/youtube-api.service";

@Controller("youtube-api")
export class YoutubeApiController {
  private readonly logger = new Logger(YoutubeApiController.name);

  constructor(private readonly youtubeApiService: YoutubeApiService) {}

  @Get("validate-key")
  async validateApiKey(): Promise<{ valid: boolean; message: string }> {
    try {
      const isValid = await this.youtubeApiService.validateApiKey();
      return {
        valid: isValid,
        message: isValid ? "API 키가 유효합니다." : "API 키가 유효하지 않습니다.",
      };
    } catch (error) {
      this.logger.error("API 키 검증 중 오류:", error);
      return {
        valid: false,
        message: `API 키 검증 실패: ${error.message}`,
      };
    }
  }

  @Get("channel/:channelId/videos")
  async getChannelVideos(
    @Param("channelId") channelId: string,
    @Query("maxResults") maxResults?: string,
    @Query("pageToken") pageToken?: string,
  ): Promise<{
    videos: YoutubeVideo[];
    totalVideos: number;
    nextPageToken?: string;
    hasMore: boolean;
  }> {
    try {
      const maxResultsNum = maxResults ? parseInt(maxResults) : 50;
      
      if (isNaN(maxResultsNum) || maxResultsNum <= 0) {
        throw new BadRequestException("maxResults는 양의 정수여야 합니다.");
      }

      return await this.youtubeApiService.getChannelVideos(
        channelId,
        maxResultsNum,
        pageToken,
      );
    } catch (error) {
      this.logger.error("채널 비디오 목록 조회 중 오류:", error);
      throw new BadRequestException(
        `채널 비디오 목록을 가져올 수 없습니다: ${error.message}`,
      );
    }
  }

  @Get("channel/:channelId/videos/all")
  async getAllChannelVideos(
    @Param("channelId") channelId: string,
    @Query("maxResults") maxResults?: string,
  ): Promise<{
    videos: YoutubeVideo[];
    totalVideos: number;
  }> {
    try {
      const maxResultsNum = maxResults ? parseInt(maxResults) : 1000;
      
      if (isNaN(maxResultsNum) || maxResultsNum <= 0) {
        throw new BadRequestException("maxResults는 양의 정수여야 합니다.");
      }

      const videos = await this.youtubeApiService.getAllChannelVideos(
        channelId,
        maxResultsNum,
      );

      return {
        videos,
        totalVideos: videos.length,
      };
    } catch (error) {
      this.logger.error("전체 채널 비디오 목록 조회 중 오류:", error);
      throw new BadRequestException(
        `전체 채널 비디오 목록을 가져올 수 없습니다: ${error.message}`,
      );
    }
  }

  @Get("extract-channel-id")
  async extractChannelId(
    @Query("url") channelUrl: string,
  ): Promise<{ channelId: string; message: string }> {
    try {
      if (!channelUrl) {
        throw new BadRequestException("channelUrl 쿼리 파라미터가 필요합니다.");
      }

      const channelId = await this.youtubeApiService.extractChannelIdFromUrl(
        channelUrl,
      );

      return {
        channelId,
        message: "채널 ID 추출 성공",
      };
    } catch (error) {
      this.logger.error("채널 ID 추출 중 오류:", error);
      throw new BadRequestException(
        `채널 ID를 추출할 수 없습니다: ${error.message}`,
      );
    }
  }

  @Get("channel-info")
  async getChannelInfo(
    @Query("url") channelUrl: string,
  ): Promise<{ id: string; title: string; message: string }> {
    try {
      if (!channelUrl) {
        throw new BadRequestException("channelUrl 쿼리 파라미터가 필요합니다.");
      }

      const channelInfo = await this.youtubeApiService.getChannelInfo(channelUrl);

      return {
        ...channelInfo,
        message: "채널 정보 조회 성공",
      };
    } catch (error) {
      this.logger.error("채널 정보 조회 중 오류:", error);
      throw new BadRequestException(
        `채널 정보를 조회할 수 없습니다: ${error.message}`,
      );
    }
  }
} 