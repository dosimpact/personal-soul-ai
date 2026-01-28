import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { Payload } from "youtube-dl-exec";
import { isErrorWithMessage } from "../../common/utils/error-utils";
import { isTruthyQuery } from "../../common/utils/rest-api-utils";
import {
  YoutubeVideoInfo,
  YoutubeVideoInfoService,
} from "../services/youtube-video-info.service";
import { UpdateRawYoutubeVideoDto } from "../dto/update-raw-youtube-video.dto";
import { RawYoutubeVideo } from "../entities/raw-youtube-video.entity";

interface GetMultipleVideoInfoDto {
  videoIds: string[];
  skipRawVideoInfoWhenCollected?: boolean;
}

@Controller("youtube-video-info")
export class YoutubeVideoInfoController {
  constructor(
    private readonly youtubeVideoInfoService: YoutubeVideoInfoService
  ) {}

  /**
   * 단일 비디오 정보 조회
   * GET /youtube-video-info/:videoId?skipRawVideoInfoWhenCollected=true
   */
  @Get(":videoId")
  async getVideoInfo(
    @Param("videoId") videoId: string,
    @Query("skipRawVideoInfoWhenCollected")
    skipRawVideoInfoWhenCollected?: string
  ): Promise<{
    rawVideoInfo: Payload;
    databaseYoutubeVideoInfo: YoutubeVideoInfo;
  }> {
    if (!videoId) {
      throw new HttpException(
        "비디오 ID는 필수입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    // 쿼리 파라미터를 boolean으로 변환 (기본값: true)
    const skipWhenCollected = isTruthyQuery(
      skipRawVideoInfoWhenCollected,
      true
    );

    try {
      return await this.youtubeVideoInfoService.getVideoInfo(
        videoId,
        skipWhenCollected
      );
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `비디오 정보 조회 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 여러 비디오 정보 일괄 조회 및 수집
   * POST /youtube-video-info/batch
   */
  @Post("batch")
  async getMultipleVideoInfo(
    @Body() dto: GetMultipleVideoInfoDto
  ): Promise<YoutubeVideoInfo[]> {
    if (!dto.videoIds || dto.videoIds.length === 0) {
      throw new HttpException(
        "비디오 ID 배열은 필수입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      return await this.youtubeVideoInfoService.getMultipleVideoInfo({
        videoIds: dto.videoIds,
        skipRawVideoInfoWhenCollected:
          dto.skipRawVideoInfoWhenCollected ?? true,
        usingCollectedDataOnly: false,
      });
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `비디오 정보 일괄 조회 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 여러 비디오 정보 일괄 조회
   * POST /youtube-video-info/batch
   */
  @Post("search")
  async getMultipleVideoInfoOnlyCollected(
    @Body() dto: { videoIds: string[] }
  ): Promise<YoutubeVideoInfo[]> {
    if (!dto.videoIds || dto.videoIds.length === 0) {
      throw new HttpException(
        "비디오 ID 배열은 필수입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      return await this.youtubeVideoInfoService.getMultipleVideoInfo({
        videoIds: dto.videoIds,
        usingCollectedDataOnly: true,
      });
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `비디오 정보 일괄 조회 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * RawYoutubeVideo upsert (생성 또는 업데이트)
   * PATCH /youtube-video-info/:videoId/upsert
   */
  @Patch(":videoId/upsert")
  async upsertRawYoutubeVideo(
    @Param("videoId") videoId: string,
    @Body() updateRawYoutubeVideoDto: UpdateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo> {
    if (!videoId) {
      throw new HttpException(
        "비디오 ID는 필수입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      return await this.youtubeVideoInfoService.upsertRawYoutubeVideo(
        videoId,
        updateRawYoutubeVideoDto
      );
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `RawYoutubeVideo upsert 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
