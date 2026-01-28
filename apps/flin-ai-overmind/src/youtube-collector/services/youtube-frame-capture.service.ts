import { exec } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import * as util from "node:util";
import { Injectable, Logger } from "@nestjs/common";
import * as youtubedlExec from "youtube-dl-exec";

interface ErrorWithMessage {
  message: string;
  stack?: string;
}

function isErrorWithMessage(error: unknown): error is ErrorWithMessage {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}

export interface FrameCaptureResult {
  frameBuffer: Buffer;
  fileName: string;
  filePath: string;
  fromCache: boolean;
}

@Injectable()
export class YoutubeFrameCaptureService {
  private readonly logger = new Logger(YoutubeFrameCaptureService.name);
  private readonly execPromise = util.promisify(exec);

  /**
   * YouTube URL에서 비디오 ID를 추출하는 함수
   */
  private extractVideoId(url: string): string {
    const regex =
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : "";
  }

  /**
   * 시간을 초 단위로 변환하는 함수
   */
  private timeToSeconds(time: string): number {
    // HH:MM:SS 형식 처리
    if (time.includes(":")) {
      const parts = time.split(":").map(Number);
      if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
      }
      if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
      }
    }
    // 초 단위로 직접 입력된 경우
    return Number.parseFloat(time);
  }

  /**
   * 파일명을 생성하는 함수
   */
  private generateFileName(videoId: string, timeInSeconds: number): string {
    return `${videoId}_${timeInSeconds}s.png`;
  }

  /**
   * 로컬 캐시에서 프레임을 찾는 함수
   */
  private findLocalCache(fileName: string): Buffer | null {
    try {
      const staticDir = path.join(process.cwd(), "static");
      const filePath = path.join(staticDir, fileName);

      if (fs.existsSync(filePath)) {
        this.logger.log(`로컬 캐시에서 프레임 발견: ${fileName}`);
        return fs.readFileSync(filePath);
      }
    } catch (error) {
      this.logger.warn(`로컬 캐시 검색 중 오류: ${error}`);
    }
    return null;
  }

  /**
   * Supabase 스토리지에서 프레임을 찾는 함수
   */
  private findSupabaseCache(): Buffer | null {
    try {
      // TODO: Supabase 클라이언트 구현 필요
      // const { data, error } = await supabase.storage
      //   .from('youtube-frames')
      //   .download(fileName);

      // if (data) {
      //   this.logger.log(`Supabase 캐시에서 프레임 발견: ${fileName}`);
      //   return Buffer.from(await data.arrayBuffer());
      // }

      this.logger.log("Supabase 스토리지 기능은 아직 구현되지 않았습니다.");
      return null;
    } catch (error) {
      this.logger.warn(`Supabase 캐시 검색 중 오류: ${error}`);
      return null;
    }
  }

  /**
   * Supabase 스토리지에 프레임을 저장하는 함수
   */
  private saveToSupabase(): void {
    try {
      // TODO: Supabase 클라이언트 구현 필요
      // const { error } = await supabase.storage
      //   .from('youtube-frames')
      //   .upload(fileName, frameBuffer, {
      //     contentType: 'image/png',
      //     cacheControl: '3600'
      //   });

      // if (error) throw error;

      this.logger.log("Supabase 스토리지 기능은 아직 구현되지 않았습니다.");
    } catch (error) {
      this.logger.error(`Supabase 저장 중 오류: ${error}`);
      throw error;
    }
  }

  /**
   * 로컬에 프레임을 저장하는 함수
   */
  private saveToLocal(fileName: string, frameBuffer: Buffer): string {
    try {
      const staticDir = path.join(process.cwd(), "static");

      // static 디렉토리가 없으면 생성
      if (!fs.existsSync(staticDir)) {
        fs.mkdirSync(staticDir, { recursive: true });
      }

      const filePath = path.join(staticDir, fileName);
      fs.writeFileSync(filePath, frameBuffer);

      this.logger.log(`로컬에 프레임 저장 완료: ${filePath}`);
      return filePath;
    } catch (error) {
      this.logger.error(`로컬 저장 중 오류: ${error}`);
      throw error;
    }
  }

  /**
   * YouTube 영상에서 특정 시간의 프레임을 캡처하는 메소드
   * @param videoUrl YouTube 영상 URL
   * @param time 시간 (초 단위 또는 HH:MM:SS 형식)
   * @param usingSupabaseStorage Supabase 스토리지 사용 여부
   * @returns 프레임 버퍼와 메타데이터
   */
  async captureFrame(
    videoUrl: string,
    time: string,
    usingSupabaseStorage = false,
  ): Promise<FrameCaptureResult> {
    const videoId = this.extractVideoId(videoUrl);
    if (!videoId) {
      throw new Error("유효한 YouTube URL이 아닙니다.");
    }

    const timeInSeconds = this.timeToSeconds(time);
    if (Number.isNaN(timeInSeconds) || timeInSeconds < 0) {
      throw new Error("유효한 시간 형식이 아닙니다. (초 단위 또는 HH:MM:SS)");
    }

    const fileName = this.generateFileName(videoId, timeInSeconds);
    let frameBuffer: Buffer | null = null;
    let fromCache = false;

    try {
      // 1. 캐시에서 먼저 검색
      if (usingSupabaseStorage) {
        frameBuffer = this.findSupabaseCache();
        if (frameBuffer) {
          fromCache = true;
        }
      }

      // Supabase에서 찾지 못했거나 사용하지 않는 경우 로컬 캐시 검색
      if (!frameBuffer) {
        frameBuffer = this.findLocalCache(fileName);
        if (frameBuffer) {
          fromCache = true;
        }
      }

      // 2. 캐시에 없으면 새로 캡처
      if (!frameBuffer) {
        this.logger.log(`프레임 캡처 시작: ${videoUrl} at ${timeInSeconds}s`);

        // YouTube URL을 실제 스트리밍 URL로 변환
        const videoInfo = await youtubedlExec.youtubeDl(videoUrl, {
          dumpSingleJson: true,
          skipDownload: true,
          noCheckCertificates: true,
          noWarnings: true,
        });

        this.logger.log(`youtube-dl-exec 결과 타입: ${typeof videoInfo}`);
        this.logger.log(
          "youtube-dl-exec 결과:",
          JSON.stringify(videoInfo, null, 2),
        );

        // 다양한 URL 속성 확인
        let streamingUrl: string | null = null;

        if (typeof videoInfo === "object" && videoInfo !== null) {
          // formats 배열에서 가장 적합한 스트리밍 URL 찾기
          if ("formats" in videoInfo && Array.isArray(videoInfo.formats)) {
            const formats = videoInfo.formats as Record<string, unknown>[];

            // 비디오가 포함된 포맷 중에서 가장 좋은 품질의 URL 찾기
            const videoFormats = formats.filter(
              (format) =>
                typeof format === "object" &&
                format !== null &&
                "url" in format &&
                "vcodec" in format &&
                format.vcodec !== "none",
            );

            if (videoFormats.length > 0) {
              // 가장 높은 해상도나 품질의 포맷 선택
              const bestFormat = videoFormats.reduce((best, current) => {
                const bestHeight =
                  (best as Record<string, unknown>).height || 0;
                const currentHeight =
                  (current as Record<string, unknown>).height || 0;
                return currentHeight > bestHeight ? current : best;
              });

              streamingUrl = (bestFormat as Record<string, unknown>)
                .url as string;
              this.logger.log(
                `최적의 비디오 포맷에서 스트리밍 URL 발견: ${streamingUrl}`,
              );
            } else {
              // 비디오 포맷이 없으면 첫 번째 포맷 사용
              const firstFormat = formats[0];
              if (
                typeof firstFormat === "object" &&
                firstFormat !== null &&
                "url" in firstFormat
              ) {
                streamingUrl = firstFormat.url as string;
                this.logger.log(
                  `첫 번째 포맷에서 스트리밍 URL 발견: ${streamingUrl}`,
                );
              }
            }
          }

          // formats에서 찾지 못한 경우 다른 URL 속성들 확인
          if (!streamingUrl) {
            const possibleUrlProps = [
              "url",
              "webpage_url",
              "requested_url",
              "original_url",
            ];

            for (const prop of possibleUrlProps) {
              if (prop in videoInfo && videoInfo[prop]) {
                streamingUrl = videoInfo[prop] as string;
                this.logger.log(`스트리밍 URL 발견 (${prop}): ${streamingUrl}`);
                break;
              }
            }
          }
        }

        if (!streamingUrl) {
          this.logger.error(
            "사용 가능한 URL 속성들:",
            Object.keys(videoInfo || {}),
          );
          throw new Error("비디오 스트리밍 URL을 가져올 수 없습니다.");
        }

        // 임시 파일 경로
        const tempDir = path.join(process.cwd(), "temp_frames");
        if (!fs.existsSync(tempDir)) {
          fs.mkdirSync(tempDir, { recursive: true });
        }

        const tempFilePath = path.join(tempDir, `temp_${fileName}`);

        // ffmpeg로 특정 시간의 프레임 추출 (스트리밍 방식)
        const command = `ffmpeg -ss ${timeInSeconds} -i "${streamingUrl}" -vframes 1 -q:v 2 "${tempFilePath}" -y`;

        this.logger.log(`ffmpeg 명령어 실행: ${command}`);
        await this.execPromise(command);

        // 임시 파일을 버퍼로 읽기
        frameBuffer = fs.readFileSync(tempFilePath);

        // 임시 파일 삭제
        fs.unlinkSync(tempFilePath);

        this.logger.log(`프레임 캡처 완료: ${fileName}`);

        // 3. 캐시에 저장
        if (usingSupabaseStorage) {
          this.saveToSupabase();
        } else {
          this.saveToLocal(fileName, frameBuffer);
        }
      }

      // 4. 결과 반환
      const filePath = usingSupabaseStorage
        ? `supabase://youtube-frames/${fileName}`
        : path.join(process.cwd(), "static", fileName);

      return {
        frameBuffer,
        fileName,
        filePath,
        fromCache,
      };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";
      const errorStack =
        isErrorWithMessage(error) && error.stack ? error.stack : "";

      this.logger.error(
        `프레임 캡처 중 오류 발생: ${errorMessage}`,
        errorStack,
      );
      throw error;
    }
  }

  /**
   * 캐시된 프레임 목록을 가져오는 메소드
   */
  getCachedFrames(): string[] {
    try {
      const staticDir = path.join(process.cwd(), "static");

      if (!fs.existsSync(staticDir)) {
        return [];
      }

      const files = fs
        .readdirSync(staticDir)
        .filter((file) => file.endsWith(".png"))
        .sort((a, b) => {
          const statA = fs.statSync(path.join(staticDir, a));
          const statB = fs.statSync(path.join(staticDir, b));
          return statB.mtime.getTime() - statA.mtime.getTime();
        });

      return files;
    } catch (error) {
      this.logger.error(`캐시된 프레임 목록 조회 중 오류: ${error}`);
      return [];
    }
  }

  /**
   * 특정 프레임을 삭제하는 메소드
   */
  deleteFrame(fileName: string): boolean {
    try {
      const staticDir = path.join(process.cwd(), "static");
      const filePath = path.join(staticDir, fileName);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        this.logger.log(`프레임 삭제 완료: ${fileName}`);
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error(`프레임 삭제 중 오류: ${error}`);
      return false;
    }
  }
}
