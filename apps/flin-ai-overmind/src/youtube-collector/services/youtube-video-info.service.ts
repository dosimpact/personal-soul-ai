import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import * as youtubedlExec from "youtube-dl-exec";
import { CreateRawYoutubeVideoDto } from "../dto/create-raw-youtube-video.dto";
import { UpdateRawYoutubeVideoDto } from "../dto/update-raw-youtube-video.dto";
import { RawYoutubeVideo } from "../entities/raw-youtube-video.entity";
import { RawYoutubeVideoRepository } from "../repositories/raw-youtube-video.repository";

export interface YoutubeVideoInfo {
  video_id: string;
  title: string;
  url: string;
  description: string | null;
  upload_date: string | null;
  duration: number | null;
  view_count: number | null;
  channel_url: string;
  channel: string | null;
  channel_id: string | null;
  channel_follower_count: number | null;
  uploader_url: string | null;
  title_ko_kr: string | null;
}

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

@Injectable()
export class YoutubeVideoInfoService {
  private readonly logger = new Logger(YoutubeVideoInfoService.name);

  constructor(
    private readonly rawYoutubeVideoRepository: RawYoutubeVideoRepository
  ) {}

  /**
   * YouTube 비디오 ID로 비디오 정보를 가져오는 메소드
   * @param videoId YouTube 비디오 ID
   * @param skipRawVideoInfoWhenCollected true면 DB에서 조회, 없으면 youtube-dl-exec 사용. false면 항상 youtube-dl-exec 사용
   * @returns 비디오 정보
   */
  async getVideoInfo(
    videoId: string,
    skipRawVideoInfoWhenCollected = false
  ): Promise<{
    rawVideoInfo: youtubedlExec.Payload;
    databaseYoutubeVideoInfo: YoutubeVideoInfo;
  }> {
    if (!videoId) {
      throw new BadRequestException("비디오 ID는 필수입니다.");
    }

    // YouTube URL 생성
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

    try {
      // skipRawVideoInfoWhenCollected가 true면 DB에서 먼저 조회
      if (skipRawVideoInfoWhenCollected) {
        const existingVideo =
          await this.rawYoutubeVideoRepository.findByVideoId(videoId);

        if (existingVideo) {
          this.logger.log(`DB에서 비디오 정보 조회: ${videoId}`);

          // DB 데이터를 YoutubeVideoInfo 형식으로 변환
          const result = CreateRawYoutubeVideoDto.of(
            existingVideo
          ) as YoutubeVideoInfo;

          // rawVideoInfo는 DB에 저장되지 않으므로 빈 객체 반환 (또는 null)
          // 하지만 인터페이스상 Payload를 반환해야 하므로 최소한의 구조 반환
          const rawVideoInfo = {} as unknown as youtubedlExec.Payload;

          return { rawVideoInfo, databaseYoutubeVideoInfo: result };
        }
      }

      // DB에 없거나 skipRawVideoInfoWhenCollected가 false면 youtube-dl-exec 사용
      this.logger.log(`비디오 정보 수집 시작: ${videoId}`);

      // youtube-dl-exec를 사용하여 비디오 정보 가져오기
      const videoInfo = (await youtubedlExec.youtubeDl(videoUrl, {
        dumpSingleJson: true, // JSON 형식으로 비디오 정보만 출력
        noCheckCertificates: true, // SSL 인증서 검증 건너뛰기
        noWarnings: true, // 경고 메시지 숨기기
        callHome: false, // 홈페이지 호출 비활성화
        preferFreeFormats: false, // 무료 포맷 우선 선택 비활성화
        addHeader: [
          // HTTP 헤더 추가 (YouTube 접근을 위한 브라우저 정보)
          "referer:youtube.com",
          "user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        ],
      })) as youtubedlExec.Payload;

      // 응답 데이터 파싱 및 변환
      const result: YoutubeVideoInfo = {
        video_id: videoId,
        title: videoInfo.title || "",
        url: videoUrl,
        description: videoInfo.description || null,
        upload_date: videoInfo.upload_date,
        duration: videoInfo.duration || null,
        view_count: videoInfo.view_count || null,
        channel_url: videoInfo.channel_url,
        channel: videoInfo.channel,
        channel_id: videoInfo.channel_id,
        channel_follower_count: videoInfo.channel_follower_count,
        uploader_url: videoInfo.uploader_url,
        title_ko_kr: null, // youtube-dl-exec에서는 한국어 제목을 제공하지 않으므로 null
      };

      // raw_youtube_video 테이블에 저장
      const videoData = CreateRawYoutubeVideoDto.of(result);

      await this.rawYoutubeVideoRepository.createOrUpdate(videoId, videoData);
      this.logger.log(`비디오 정보 DB 저장 완료: ${videoId}`);

      this.logger.log(`비디오 정보 수집 완료: ${videoId} - ${result.title}`);
      return { rawVideoInfo: videoInfo, databaseYoutubeVideoInfo: result };
    } catch (error: unknown) {
      const errorMessage = isErrorWithMessage(error)
        ? error.message
        : "알 수 없는 오류";

      this.logger.error(
        `비디오 정보 수집 중 오류 발생 (${videoId}): ${errorMessage}`,
        error instanceof Error ? error.stack : undefined
      );

      throw new BadRequestException(
        `비디오 정보를 가져올 수 없습니다: ${errorMessage}`
      );
    }
  }

  /**
   * 여러 비디오 ID로 비디오 정보를 일괄 가져오는 메소드
   * @param videoIds YouTube 비디오 ID 배열
   * @param skipRawVideoInfoWhenCollected true면 DB에서 조회, 없으면 youtube-dl-exec 사용. false면 항상 youtube-dl-exec 사용
   * @returns 비디오 정보 배열
   */
  async getMultipleVideoInfo({
    videoIds = [],
    skipRawVideoInfoWhenCollected = true,
    usingCollectedDataOnly = true,
  }: {
    videoIds: string[];
    skipRawVideoInfoWhenCollected?: boolean;
    usingCollectedDataOnly?: boolean;
  }): Promise<YoutubeVideoInfo[]> {
    if (!videoIds || videoIds.length === 0) {
      throw new BadRequestException("비디오 ID 배열은 필수입니다.");
    }

    this.logger.log(`${videoIds.length}개의 비디오 정보 수집 시작`);

    // skipRawVideoInfoWhenCollected가 true인 경우 DB에서 먼저 일괄 조회
    if (skipRawVideoInfoWhenCollected) {
      const existingVideos =
        await this.rawYoutubeVideoRepository.findByVideoIds(videoIds);

      // DB에서 조회된 비디오 ID 맵 생성
      const existingVideoMap = new Map(
        existingVideos.map((video) => [video.video_id, video])
      );

      // DB에 없는 비디오 ID 찾기
      const missingVideoIds = videoIds.filter(
        (id) => !existingVideoMap.has(id)
      );

      const results: YoutubeVideoInfo[] = [];

      // DB에서 조회된 비디오 정보를 결과에 추가
      for (const video of existingVideos) {
        results.push(CreateRawYoutubeVideoDto.of(video) as YoutubeVideoInfo);
      }

      // DB에 없는 비디오들은 병렬로 수집
      if (missingVideoIds.length > 0 && !usingCollectedDataOnly) {
        this.logger.log(
          `DB에 없는 ${missingVideoIds.length}개 비디오 정보 수집 시작`
        );

        const promises = missingVideoIds.map((videoId) =>
          this.getVideoInfo(videoId, false).then(
            ({ databaseYoutubeVideoInfo }) => ({
              videoId,
              data: databaseYoutubeVideoInfo,
            })
          )
        );

        const settledResults = await Promise.allSettled(promises);

        // 성공/실패 결과 분리
        settledResults.forEach((result, index) => {
          const videoId = missingVideoIds[index];

          if (result.status === "fulfilled") {
            results.push(result.value.data);
          } else {
            const errorMessage = isErrorWithMessage(result.reason)
              ? result.reason.message
              : "알 수 없는 오류";
            this.logger.warn(
              `비디오 ${videoId} 정보 수집 실패: ${errorMessage}`
            );
          }
        });
      }

      // 입력 순서대로 정렬하여 반환
      const videoMap = new Map(results.map((v) => [v.video_id, v]));
      const orderedResults = videoIds
        .map((id) => videoMap.get(id))
        .filter((v): v is YoutubeVideoInfo => v !== undefined);

      this.logger.log(
        `비디오 정보 수집 완료: DB 조회 ${existingVideos.length}개, 새로 수집 ${missingVideoIds.length}개, 총 ${orderedResults.length}개`
      );

      return orderedResults;
    }

    // skipRawVideoInfoWhenCollected가 false인 경우 모든 비디오 정보를 병렬로 수집
    const promises = videoIds.map((videoId) =>
      this.getVideoInfo(videoId, false).then(
        ({ databaseYoutubeVideoInfo }) => ({
          videoId,
          data: databaseYoutubeVideoInfo,
        })
      )
    );

    const settledResults = await Promise.allSettled(promises);

    const results: YoutubeVideoInfo[] = [];
    const errors: Array<{ videoId: string; error: string }> = [];

    // 성공/실패 결과 분리
    settledResults.forEach((result, index) => {
      const videoId = videoIds[index];

      if (result.status === "fulfilled") {
        results.push(result.value.data);
      } else {
        const errorMessage = isErrorWithMessage(result.reason)
          ? result.reason.message
          : "알 수 없는 오류";
        errors.push({ videoId, error: errorMessage });
        this.logger.warn(`비디오 ${videoId} 정보 수집 실패: ${errorMessage}`);
      }
    });

    this.logger.log(
      `비디오 정보 수집 완료: 성공 ${results.length}개, 실패 ${errors.length}개`
    );

    if (errors.length > 0) {
      this.logger.warn("실패한 비디오들:", errors);
    }

    return results;
  }

  /**
   * RawYoutubeVideo upsert (생성 또는 업데이트)
   * @param videoId YouTube 비디오 ID
   * @param updateRawYoutubeVideoDto 업데이트할 데이터
   * @returns 업데이트된 RawYoutubeVideo
   */
  async upsertRawYoutubeVideo(
    videoId: string,
    updateRawYoutubeVideoDto: UpdateRawYoutubeVideoDto
  ): Promise<RawYoutubeVideo> {
    if (!videoId) {
      throw new BadRequestException("비디오 ID는 필수입니다.");
    }

    const existingVideo =
      await this.rawYoutubeVideoRepository.findByVideoId(videoId);

    if (existingVideo) {
      // 기존 비디오가 있으면 업데이트
      this.logger.log(`RawYoutubeVideo 업데이트: ${videoId}`);
      const updated = await this.rawYoutubeVideoRepository.updateByVideoId(
        videoId,
        updateRawYoutubeVideoDto
      );
      if (!updated) {
        throw new BadRequestException(
          `비디오 ID ${videoId} 업데이트에 실패했습니다.`
        );
      }
      return updated;
    }

    // 기존 비디오가 없으면 생성
    this.logger.log(`RawYoutubeVideo 생성: ${videoId}`);
    const createDto: CreateRawYoutubeVideoDto = {
      video_id: videoId,
      ...updateRawYoutubeVideoDto,
    } as CreateRawYoutubeVideoDto;

    return await this.rawYoutubeVideoRepository.createOrUpdate(
      videoId,
      createDto
    );
  }
}
