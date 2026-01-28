import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Query,
} from "@nestjs/common";
import {
  SubtitlesResult,
  YoutubeScriptService,
} from "../services/youtube-script.service";
import { RawDataYoutubeVideoScript } from "../entities/raw-data-youtube-video-script.entity";
import { isErrorWithMessage } from "../../common/utils/error-utils";
import { isTruthyQuery } from "src/common/utils/rest-api-utils";

@Controller("youtube-script")
export class YoutubeScriptController {
  constructor(private readonly youtubeScriptService: YoutubeScriptService) {}

  // http://localhost:4000/youtube-script/download?url=https://www.youtube.com/watch?v=RzVABPt9f-g
  @Get("download")
  async downloadScript(
    @Query("url") url: string,
    @Query("langs") langs?: string
  ): Promise<SubtitlesResult> {
    if (!url) {
      throw new HttpException(
        "URL은 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      const subtitles = await this.youtubeScriptService.getSubtitles(
        url,
        langs || "ko,en"
      );
      return subtitles;
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `자막 다운로드 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 비디오 ID로 스크립트를 수집하고 DB에 저장하는 엔드포인트
   * GET /youtube-script/collect-and-save
   */
  @Get("collect-and-save")
  async collectAndSaveScript(
    @Query("videoId") videoId: string,
    @Query("langs") langs?: string,
    @Query("skipWhenCollected") skipWhenCollected?: string // DB에 저장된 스크립트가 있으면 수집을 건너뛴다.
  ): Promise<RawDataYoutubeVideoScript> {
    if (!videoId) {
      throw new HttpException(
        "videoId는 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      const result = await this.youtubeScriptService.collectAndSaveScript(
        videoId,
        langs || "ko,en",
        isTruthyQuery(skipWhenCollected)
      );
      return result;
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `스크립트 수집 및 저장 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
