import { Controller, Get, Logger, Query } from "@nestjs/common";
import {
  YoutubeChannelResponse,
  YoutubeChannelService,
  YoutubeVideo,
} from "../services/youtube-channel.service";

@Controller("youtube-channel")
export class YoutubeChannelController {
  private readonly logger = new Logger(YoutubeChannelController.name);

  constructor(private readonly youtubeChannelService: YoutubeChannelService) {}

  // http://localhost:4000/youtube-channel/videos?channelUrl=https://www.youtube.com/channel/UC-9-kyTW8ZkZNDHQJ6FgpwQ
  @Get("videos")
  async getChannelVideos(
    @Query("channelUrl") channelUrl: string,
    @Query("limit") limit?: number,
    @Query("includeShorts") includeShorts?: string // "true" 또는 "false"
  ): Promise<YoutubeChannelResponse> {
    this.logger.log(
      `[getChannelVideos] 채널 URL: ${channelUrl}, limit: ${limit}, includeShorts: ${includeShorts}`
    );

    if (!channelUrl) {
      this.logger.error("채널 URL이 제공되지 않았습니다.");
      return {
        methodCounts: { method1: 0, method2: 0, method3: 0, method4: 0 },
        totalVideos: 0,
        bestMethod: 0,
        videos: [],
      };
    }

    try {
      let url = channelUrl;
      if (!url.startsWith("http")) {
        if (url.startsWith("@")) {
          url = `https://www.youtube.com/${url}`;
        } else {
          url = `https://www.youtube.com/@${url}`;
        }
      }

      // 쿼리 파라미터 값을 boolean으로 변환
      const includeShortVideos = includeShorts === "true";

      const result = await this.youtubeChannelService.getChannelVideos(
        url,
        limit ? Number.parseInt(limit.toString(), 10) : undefined,
        includeShortVideos // 숏츠 포함 여부 전달
      );

      this.logger.log(`총 ${result.totalVideos}개의 비디오를 반환합니다.`);
      if (result.shortsCount !== undefined) {
        this.logger.log(
          `${result.shortsCount}개의 숏츠 영상이 필터링되었습니다.`
        );
      }

      return result;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      const errorStack = error instanceof Error ? error.stack : "";
      this.logger.error(
        `채널 비디오 가져오기 오류: ${errorMessage}`,
        errorStack
      );
      throw error;
    }
  }

  // http://localhost:4000/youtube-channel/playlist?playlistUrl=https://www.youtube.com/watch?v=4Ii_bVrLPzo&list=PL373TTM9-lRWqz26hk_JlbFoe5YeiUF-x&index=1
  @Get("playlist")
  async getPlaylistVideos(
    @Query("playlistUrl") playlistUrl: string,
    @Query("includeUploadDate") includeUploadDate?: string // "true"이면 상세 정보 포함 (느림)
  ): Promise<YoutubeVideo[]> {
    this.logger.log(
      `플레이리스트 요청 받음: ${playlistUrl}, 업로드 날짜 포함: ${includeUploadDate || "아니오"}`
    );

    if (!playlistUrl) {
      this.logger.error("플레이리스트 URL이 제공되지 않았습니다.");
      return [];
    }

    try {
      const includeDetailedInfo = includeUploadDate === "true";
      const videos = await this.youtubeChannelService.getPlaylistVideos(
        playlistUrl,
        includeDetailedInfo
      );
      this.logger.log(
        `총 ${videos.length}개의 플레이리스트 비디오를 반환합니다.`
      );
      return videos;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      const errorStack = error instanceof Error ? error.stack : "";
      this.logger.error(
        `플레이리스트 비디오 가져오기 오류: ${errorMessage}`,
        errorStack
      );
      throw error;
    }
  }

  // http://localhost:4000/youtube-channel/videos/paginated?channelUrl=https://www.youtube.com/channel/UC-9-kyTW8ZkZNDHQJ6FgpwQ&start=1&end=50
  @Get("videos/paginated")
  async getChannelVideosPaginated(
    @Query("channelUrl") channelUrl: string,
    @Query("start") start?: string,
    @Query("end") end?: string
  ): Promise<YoutubeVideo[]> {
    this.logger.log(
      `[getChannelVideosPaginated] 채널 URL: ${channelUrl}, start: ${start}, end: ${end}`
    );

    if (!channelUrl) {
      this.logger.error("채널 URL이 제공되지 않았습니다.");
      return [];
    }

    // start와 end 값 검증 및 기본값 설정
    const startIndex = start ? Number.parseInt(start.toString(), 10) : 1;
    const endIndex = end
      ? Number.parseInt(end.toString(), 10)
      : startIndex + 50; // 기본값: start + 50

    if (Number.isNaN(startIndex) || startIndex < 1) {
      this.logger.error(`유효하지 않은 start 값: ${start}`);
      return [];
    }

    if (Number.isNaN(endIndex) || endIndex < startIndex) {
      this.logger.error(
        `유효하지 않은 end 값: ${end} (start: ${startIndex}보다 작거나 같음)`
      );
      return [];
    }

    try {
      let url = channelUrl;
      if (!url.startsWith("http")) {
        if (url.startsWith("@")) {
          url = `https://www.youtube.com/${url}`;
        } else {
          url = `https://www.youtube.com/@${url}`;
        }
      }

      const videos = await this.youtubeChannelService.getChannelVideosPaginated(
        url,
        startIndex,
        endIndex
      );

      this.logger.log(
        `페이지네이션 결과: ${startIndex}-${endIndex} 범위에서 총 ${videos.length}개의 비디오를 반환합니다.`
      );

      return videos;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      const errorStack = error instanceof Error ? error.stack : "";
      this.logger.error(
        `페이지네이션 채널 비디오 가져오기 오류: ${errorMessage}`,
        errorStack
      );
      throw error;
    }
  }
}
