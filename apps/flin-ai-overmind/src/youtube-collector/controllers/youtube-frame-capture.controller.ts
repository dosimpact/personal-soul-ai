import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Query,
  Res,
  Delete,
  Param,
} from "@nestjs/common";
import { Response } from "express";
import * as fs from "node:fs";
import * as youtubedlExec from "youtube-dl-exec";
import {
  YoutubeFrameCaptureService,
  FrameCaptureResult,
} from "../services/youtube-frame-capture.service";

interface ErrorWithMessage {
  message: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}

@Controller("youtube-frame-capture")
export class YoutubeFrameCaptureController {
  constructor(
    private readonly youtubeFrameCaptureService: YoutubeFrameCaptureService,
  ) {}

  /**
   * YouTube 영상의 특정 시간 프레임을 캡처하여 PNG 이미지로 반환
   * GET /youtube-frame-capture/capture?url=VIDEO_URL&time=TIME&usingSupabaseStorage=false
   */
  @Get("capture")
  async captureFrame(
    @Query("url") url: string,
    @Query("time") time: string,
    @Query("usingSupabaseStorage") usingSupabaseStorage?: string,
    @Res() res?: Response,
  ): Promise<void> {
    if (!url) {
      throw new HttpException(
        "URL은 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!time) {
      throw new HttpException(
        "time은 필수 파라미터입니다. (초 단위 또는 HH:MM:SS 형식)",
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const useSupabase = usingSupabaseStorage === "true";

      const result: FrameCaptureResult =
        await this.youtubeFrameCaptureService.captureFrame(
          url,
          time,
          useSupabase,
        );

      // PNG 이미지를 바이너리로 응답
      if (res) {
        res.set({
          "Content-Type": "image/png",
          "Content-Length": result.frameBuffer.length.toString(),
          "Content-Disposition": `inline; filename="${result.fileName}"`,
          "Cache-Control": "public, max-age=3600", // 1시간 캐시
          "X-From-Cache": result.fromCache.toString(),
          "X-File-Name": result.fileName,
        });

        res.send(result.frameBuffer);
      }
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `프레임 캡처 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 캐시된 프레임 목록 조회
   * GET /youtube-frame-capture/cache
   */
  @Get("cache")
  getCachedFrames(): { files: string[]; count: number } {
    try {
      const files = this.youtubeFrameCaptureService.getCachedFrames();

      return {
        files,
        count: files.length,
      };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `캐시된 프레임 목록 조회 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 특정 캐시된 프레임 조회
   * GET /youtube-frame-capture/cache/:fileName
   */
  @Get("cache/:fileName")
  getCachedFrame(
    @Param("fileName") fileName: string,
    @Res() res: Response,
  ): void {
    if (!fileName) {
      throw new HttpException(
        "파일명은 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // 파일명에서 .png 확장자 확인
      let finalFileName = fileName;
      if (!finalFileName.endsWith(".png")) {
        finalFileName = `${finalFileName}.png`;
      }

      const staticDir = `${process.cwd()}/static`;
      const filePath = `${staticDir}/${finalFileName}`;

      // 파일 존재 여부 확인
      if (!fs.existsSync(filePath)) {
        throw new HttpException(
          `파일을 찾을 수 없습니다: ${finalFileName}`,
          HttpStatus.NOT_FOUND,
        );
      }

      // 파일을 버퍼로 읽기
      const frameBuffer = fs.readFileSync(filePath);

      // PNG 이미지를 바이너리로 응답
      res.set({
        "Content-Type": "image/png",
        "Content-Length": frameBuffer.length.toString(),
        "Content-Disposition": `inline; filename="${finalFileName}"`,
        "Cache-Control": "public, max-age=3600", // 1시간 캐시
        "X-From-Cache": "true",
        "X-File-Name": finalFileName,
      });

      res.send(frameBuffer);
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }

      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `캐시된 프레임 조회 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 특정 캐시된 프레임 삭제
   * DELETE /youtube-frame-capture/cache/:fileName
   */
  @Delete("cache/:fileName")
  deleteCachedFrame(@Param("fileName") fileName: string): {
    success: boolean;
    message: string;
  } {
    if (!fileName) {
      throw new HttpException(
        "파일명은 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // 파일명에서 .png 확장자 확인
      let finalFileName = fileName;
      if (!finalFileName.endsWith(".png")) {
        finalFileName = `${finalFileName}.png`;
      }

      const success =
        this.youtubeFrameCaptureService.deleteFrame(finalFileName);

      if (success) {
        return {
          success: true,
          message: `프레임이 성공적으로 삭제되었습니다: ${finalFileName}`,
        };
      }

      return {
        success: false,
        message: `삭제할 파일을 찾을 수 없습니다: ${finalFileName}`,
      };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `프레임 삭제 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 모든 캐시된 프레임 삭제
   * DELETE /youtube-frame-capture/cache
   */
  @Delete("cache")
  deleteAllCachedFrames(): {
    success: boolean;
    deletedCount: number;
    message: string;
  } {
    try {
      const files = this.youtubeFrameCaptureService.getCachedFrames();
      let deletedCount = 0;

      for (const fileName of files) {
        const success = this.youtubeFrameCaptureService.deleteFrame(fileName);
        if (success) {
          deletedCount++;
        }
      }

      return {
        success: true,
        deletedCount,
        message: `${deletedCount}개의 프레임이 성공적으로 삭제되었습니다.`,
      };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      throw new HttpException(
        `모든 프레임 삭제 중 오류가 발생했습니다: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 헬스 체크
   * GET /youtube-frame-capture/health
   */
  @Get("health")
  healthCheck() {
    return {
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "youtube-frame-capture",
      features: [
        "frame-capture",
        "cache-management",
        "supabase-storage-support",
      ],
    };
  }

  /**
   * 디버그용 테스트 엔드포인트
   * GET /youtube-frame-capture/debug?url=VIDEO_URL
   */
  @Get("debug")
  async debugVideoInfo(@Query("url") url: string) {
    if (!url) {
      throw new HttpException(
        "URL은 필수 파라미터입니다.",
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // youtube-dl-exec로 비디오 정보만 가져오기
      const videoInfo = await youtubedlExec.youtubeDl(url, {
        dumpSingleJson: true,
        skipDownload: true,
        noCheckCertificates: true,
        noWarnings: true,
      });

      return {
        success: true,
        videoInfo: videoInfo,
        availableKeys: Object.keys(videoInfo || {}),
        hasFormats:
          typeof videoInfo === "object" &&
          videoInfo !== null &&
          "formats" in videoInfo,
        formatsCount:
          typeof videoInfo === "object" &&
          videoInfo !== null &&
          "formats" in videoInfo &&
          Array.isArray(videoInfo.formats)
            ? videoInfo.formats.length
            : 0,
      };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      return {
        success: false,
        error: errorMessage,
      };
    }
  }
}
