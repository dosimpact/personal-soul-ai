import { exec } from "node:child_process";
import { promisify } from "node:util";
import { Injectable, Logger } from "@nestjs/common";
import * as youtubedlExec from "youtube-dl-exec";

const execAsync = promisify(exec);

// maxBuffer를 늘린 execAsync 래퍼 함수
const execAsyncWithLargeBuffer = (command: string) => {
  return execAsync(command, {
    maxBuffer: 10 * 1024 * 1024, // 10MB로 늘림 (기본값: ~200KB)
    timeout: 60000, // 60초 타임아웃
  });
};

// YouTubeDL 결과 인터페이스
interface YoutubeDlResult {
  entries?: Array<{
    _type?: string;
    ie_key?: string;
    id: string;
    url?: string;
    title: string;
    thumbnail?: string;
    thumbnails?: Array<{
      url: string;
      height?: number;
      width?: number;
    }>;
    description?: string;
    upload_date?: string;
    timestamp?: number | null;
    release_timestamp?: number | null;
    duration?: number;
    view_count?: number;
    channel_id?: string | null;
    channel?: string | null;
    channel_url?: string | null;
    uploader?: string | null;
    uploader_id?: string | null;
    uploader_url?: string | null;
    availability?: string | null;
    live_status?: string | null;
    channel_is_verified?: boolean | null;
    [key: string]: unknown; // payload에 추가 필드가 있을 수 있음
  }>;
  channel_id?: string;
}

export interface YoutubeVideo {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  uploadDate?: string;
  duration?: number;
  viewCount?: number;
  payload?: Record<string, unknown>;
}

export interface YoutubeChannelResponse {
  methodCounts: {
    method1: number;
    method2: number;
    method3: number;
    method4: number;
  };
  totalVideos: number;
  bestMethod: number;
  videos: YoutubeVideo[];
  shortsCount?: number;
}

@Injectable()
export class YoutubeChannelService {
  private readonly logger = new Logger(YoutubeChannelService.name);

  // 일정 시간 지연 함수
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * 업로드 날짜 형식 변환
   * - YYYYMMDD 형식 문자열 → YYYY-MM-DD
   * - Unix timestamp (number) → YYYY-MM-DD
   */
  private formatUploadDate(
    uploadDate?: string,
    timestamp?: number | null,
    releaseTimestamp?: number | null
  ): string {
    // 1. upload_date 문자열이 있는 경우 (YYYYMMDD 형식)
    if (uploadDate && uploadDate.length === 8) {
      try {
        const year = uploadDate.substring(0, 4);
        const month = uploadDate.substring(4, 6);
        const day = uploadDate.substring(6, 8);
        return `${year}-${month}-${day}`;
      } catch {
        return uploadDate;
      }
    }

    // 2. release_timestamp가 있는 경우 (Unix timestamp)
    if (releaseTimestamp && releaseTimestamp > 0) {
      try {
        const date = new Date(releaseTimestamp * 1000);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      } catch {
        return "";
      }
    }

    // 3. timestamp가 있는 경우 (Unix timestamp)
    if (timestamp && timestamp > 0) {
      try {
        const date = new Date(timestamp * 1000);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      } catch {
        return "";
      }
    }

    return "";
  }

  /**
   * 영상이 숏츠(Shorts)인지 확인하는 메서드
   */
  private isShort(video: YoutubeVideo): boolean {
    // URL에 '/shorts/'가 포함된 경우
    const isShortUrl = video.url.includes("/shorts/");

    // 영상 길이가 60초 이하인 경우 (duration이 있는 경우만)
    const isShortDuration =
      video.duration !== undefined && video.duration <= 60;

    // 제목에 '#shorts', '#쇼츠' 등이 포함된 경우
    const shortKeywords = [
      "#shorts",
      "#쇼츠",
      "#short",
      "#숏츠",
      "#ショート",
      "#短视频",
    ];
    const isShortTitle = shortKeywords.some((keyword) =>
      video.title.toLowerCase().includes(keyword.toLowerCase())
    );

    return isShortUrl || isShortDuration || isShortTitle;
  }

  /**
   * 비디오 목록에서 숏츠를 필터링하는 메서드
   */
  private filterShorts(videos: YoutubeVideo[]): {
    filtered: YoutubeVideo[];
    shortsCount: number;
  } {
    const shorts = videos.filter((video) => this.isShort(video));
    const filtered = videos.filter((video) => !this.isShort(video));

    this.logger.log(
      `총 ${videos.length}개 영상 중 ${shorts.length}개의 숏츠가 필터링되었습니다.`
    );

    return {
      filtered,
      shortsCount: shorts.length,
    };
  }

  /**
   * 모든 방법의 결과를 통합하여 최적의 비디오 목록을 생성하는 메서드
   */
  private mergeMethodResults(methodResults: {
    method1: YoutubeVideo[];
    method2: YoutubeVideo[];
    method3: YoutubeVideo[];
    method4: YoutubeVideo[];
  }): {
    mergedVideos: YoutubeVideo[];
    methodCounts: {
      method1: number;
      method2: number;
      method3: number;
      method4: number;
    };
    mergeStats: {
      totalUniqueVideos: number;
      videosWithDuration: number;
      videosWithViewCount: number;
    };
  } {
    this.logger.log(
      "모든 방법의 결과를 통합하여 최적의 비디오 목록을 생성합니다..."
    );

    const methodCounts = {
      method1: methodResults.method1.length,
      method2: methodResults.method2.length,
      method3: methodResults.method3.length,
      method4: methodResults.method4.length,
    };

    // 모든 방법의 비디오를 ID별로 그룹화
    const videoGroups = new Map<string, YoutubeVideo[]>();

    // method 1~4의 모든 비디오를 수집
    const allMethods = [
      { name: "method1", videos: methodResults.method1 },
      { name: "method2", videos: methodResults.method2 },
      { name: "method3", videos: methodResults.method3 },
      { name: "method4", videos: methodResults.method4 },
    ];

    for (const method of allMethods) {
      this.logger.log(
        `${method.name}의 ${method.videos.length}개 영상을 수집 중...`
      );

      for (const video of method.videos) {
        if (!videoGroups.has(video.id)) {
          videoGroups.set(video.id, []);
        }
        const group = videoGroups.get(video.id);
        if (group) {
          group.push(video);
        }
      }
    }

    // 각 비디오 ID별로 최선의 데이터 선택
    const mergedVideos: YoutubeVideo[] = [];

    for (const [, videos] of videoGroups) {
      const bestVideo = this.selectBestVideoFromGroup(videos);
      mergedVideos.push(bestVideo);
    }

    // 통합 통계 계산
    const mergeStats = {
      totalUniqueVideos: mergedVideos.length,
      videosWithDuration: mergedVideos.filter((v) => v.duration !== undefined)
        .length,
      videosWithViewCount: mergedVideos.filter((v) => v.viewCount !== undefined)
        .length,
    };

    this.logger.log(
      `통합 완료: 총 ${mergeStats.totalUniqueVideos}개의 고유 영상`
    );
    this.logger.log(`- 재생 시간 정보: ${mergeStats.videosWithDuration}개`);
    this.logger.log(`- 조회수 정보: ${mergeStats.videosWithViewCount}개`);

    return {
      mergedVideos,
      methodCounts,
      mergeStats,
    };
  }

  /**
   * 같은 비디오 ID의 여러 버전에서 최선의 데이터를 선택하는 메서드
   */
  private selectBestVideoFromGroup(videos: YoutubeVideo[]): YoutubeVideo {
    if (videos.length === 1) {
      return videos[0];
    }

    // 첫 번째 비디오를 기본으로 사용
    const bestVideo = { ...videos[0] };

    // title: 가장 긴 값 선택
    const longestTitle = videos.reduce((longest, current) =>
      current.title.length > longest.title.length ? current : longest
    );
    bestVideo.title = longestTitle.title;

    // url: 가장 처음 나온 값 선택 (이미 첫 번째 비디오의 값 사용)

    // uploadDate는 데이터가 내려오지 않으므로 제거

    // duration: 가장 처음 나온 값 선택
    const firstValidDuration = videos.find(
      (video) => video.duration !== undefined
    );
    if (firstValidDuration) {
      bestVideo.duration = firstValidDuration.duration;
    }

    // viewCount: 가장 처음 나온 값 선택
    const firstValidViewCount = videos.find(
      (video) => video.viewCount !== undefined
    );
    if (firstValidViewCount) {
      bestVideo.viewCount = firstValidViewCount.viewCount;
    }

    // thumbnail: 가장 처음 나온 값 선택
    const firstValidThumbnail = videos.find(
      (video) => video.thumbnail !== undefined
    );
    if (firstValidThumbnail) {
      bestVideo.thumbnail = firstValidThumbnail.thumbnail;
    }

    // description: 가장 긴 값 선택
    const longestDescription = videos.reduce((longest, current) =>
      (current.description?.length || 0) > (longest.description?.length || 0)
        ? current
        : longest
    );
    if (longestDescription.description) {
      bestVideo.description = longestDescription.description;
    }

    return bestVideo;
  }

  /**
   * 모든 방법을 시도하여 채널 영상을 가져오는 함수
   */
  async getChannelVideos(
    channelUrl: string,
    targetCount = 3000,
    includeShorts = false // 기본값은 숏츠 제외
  ): Promise<YoutubeChannelResponse> {
    this.logger.log(
      `${channelUrl} 채널의 영상 목록을 가져오기 위해 여러 방법을 시도합니다...`
    );

    // 결과를 저장할 객체
    const results = {
      method1: [] as YoutubeVideo[],
      method2: [] as YoutubeVideo[],
      method3: [] as YoutubeVideo[],
      method4: [] as YoutubeVideo[],
    };

    try {
      // 방법 1: 원래 구현 (일부 수정)
      this.logger.log("==== 방법 1: 기본 방법으로 시도 ====");
      results.method1 = await this.fetchVideosMethod1(channelUrl, targetCount);
      this.logger.log(
        `방법 1로 ${results.method1.length}개 영상을 가져왔습니다.`
      );

      // 방법 2: 'playlist' 매개변수 추가
      this.logger.log("==== 방법 2: 'playlist' 매개변수 사용 ====");
      results.method2 = await this.fetchVideosMethod2(channelUrl, targetCount);
      this.logger.log(
        `방법 2로 ${results.method2.length}개 영상을 가져왔습니다.`
      );

      // 방법 3: 재귀적으로 가져오기
      this.logger.log("==== 방법 3: 재귀적으로 가져오기 ====");
      // 재귀 방법에서는 원래의 결과를 모두 유지하기 위해 큰 값을 전달
      results.method3 = await this.fetchChannelVideosRecursively(
        channelUrl,
        targetCount * 2 // 2배의 여유를 두고 가져옴
      );
      this.logger.log(
        `방법 3으로 ${results.method3.length}개 영상을 가져왔습니다.`
      );

      // 방법 4: yt-dlp 직접 사용 (가능한 경우)
      this.logger.log("==== 방법 4: yt-dlp 직접 사용 ====");
      try {
        results.method4 = await this.getChannelVideosWithYtDlp(
          channelUrl,
          targetCount
        );
        this.logger.log(
          `방법 4로 ${results.method4.length}개 영상을 가져왔습니다.`
        );
      } catch {
        this.logger.log("yt-dlp 사용 중 오류 발생, 이 방법은 건너뜁니다.");
      }

      // 모든 방법의 결과를 통합
      const { mergedVideos, methodCounts, mergeStats } =
        this.mergeMethodResults(results);

      this.logger.log(
        `통합된 결과: ${mergedVideos.length}개의 고유 영상 (각 방법별: ${methodCounts.method1}, ${methodCounts.method2}, ${methodCounts.method3}, ${methodCounts.method4})`
      );

      // 통합 통계 로깅
      this.logger.log(
        `통합 통계: 재생 시간 ${mergeStats.videosWithDuration}개, 조회수 ${mergeStats.videosWithViewCount}개`
      );

      // 숏츠 필터링 (includeShorts가 false일 때)
      let filteredResults = mergedVideos;
      let shortsCount = 0;

      if (!includeShorts) {
        const filterResult = this.filterShorts(mergedVideos);
        filteredResults = filterResult.filtered;
        shortsCount = filterResult.shortsCount;
      }

      // 요청한 개수로 제한
      let finalResults = filteredResults;
      if (targetCount && filteredResults.length > targetCount) {
        finalResults = filteredResults.slice(0, targetCount);
        this.logger.log(`요청한 ${targetCount}개로 결과를 제한합니다.`);
      }

      // 가장 많은 영상을 가져온 방법 찾기 (기존 호환성을 위해)
      const counts = [
        methodCounts.method1,
        methodCounts.method2,
        methodCounts.method3,
        methodCounts.method4,
      ];
      const maxCount = Math.max(...counts);
      const bestMethodIndex = counts.indexOf(maxCount);

      // 새로운 응답 형식으로 구성
      return {
        methodCounts,
        totalVideos: finalResults.length,
        bestMethod: bestMethodIndex + 1, // 기존 호환성을 위해 유지
        videos: finalResults,
        shortsCount: !includeShorts ? shortsCount : undefined,
      };
    } catch (error: unknown) {
      this.logger.error("모든 방법을 시도하는 중 오류 발생:", error);

      // 오류가 발생해도 통합된 결과 반환
      const nonEmptyResults = [
        results.method1,
        results.method2,
        results.method3,
        results.method4,
      ].filter((arr) => arr.length > 0);

      if (nonEmptyResults.length > 0) {
        this.logger.log("오류가 발생했지만, 통합된 결과를 반환합니다.");

        // 통합된 결과 생성
        const { mergedVideos, methodCounts } = this.mergeMethodResults(results);

        // 숏츠 필터링 (includeShorts가 false일 때)
        let filteredResults = mergedVideos;
        let shortsCount = 0;

        if (!includeShorts) {
          const filterResult = this.filterShorts(mergedVideos);
          filteredResults = filterResult.filtered;
          shortsCount = filterResult.shortsCount;
        }

        // 요청한 개수로 제한
        let finalResults = filteredResults;
        if (targetCount && filteredResults.length > targetCount) {
          finalResults = filteredResults.slice(0, targetCount);
          this.logger.log(`요청한 ${targetCount}개로 결과를 제한합니다.`);
        }

        // 가장 많은 영상을 가져온 방법 찾기 (기존 호환성을 위해)
        const counts = [
          methodCounts.method1,
          methodCounts.method2,
          methodCounts.method3,
          methodCounts.method4,
        ];
        const maxCount = Math.max(...counts);
        const bestMethodIndex = counts.indexOf(maxCount);

        return {
          methodCounts,
          totalVideos: finalResults.length,
          bestMethod: bestMethodIndex + 1,
          videos: finalResults,
          shortsCount: !includeShorts ? shortsCount : undefined,
        };
      }

      throw error;
    }
  }

  /**
   * youtube-dl-exec 대신 직접 yt-dlp 명령어를 실행하는 함수
   */
  private async getChannelVideosWithYtDlp(
    channelUrl: string,
    limit = 500
  ): Promise<YoutubeVideo[]> {
    try {
      this.logger.log(
        `yt-dlp로 ${channelUrl} 채널의 영상 목록을 가져오는 중...`
      );

      // yt-dlp 명령어 구성 (영상 개수 제한 및 JSON 형식으로 출력)
      const command = `yt-dlp "${channelUrl}" --flat-playlist --dump-single-json --playlist-end ${limit} --no-warnings --no-check-certificates`;

      this.logger.log(`실행 명령어: ${command}`);
      const { stdout, stderr } = await execAsyncWithLargeBuffer(command);

      if (stderr) {
        this.logger.error("stderr:", stderr);
      }

      const result = JSON.parse(stdout) as {
        entries?: Array<Record<string, unknown>>;
      };

      if (!result.entries || result.entries.length === 0) {
        this.logger.log("영상을 찾을 수 없습니다.");
        return [];
      }

      // 결과 정리하기

      const videos = result.entries.map((entry) => ({
        id: entry.id as string,
        title: entry.title as string,
        url: `https://www.youtube.com/watch?v=${entry.id as string}`,
        thumbnail: entry.thumbnail as string | undefined,
        description: (entry.description as string | undefined) || "",
        // uploadDate는 데이터가 내려오지 않으므로 제거
        duration: entry.duration as number | undefined,
        viewCount: entry.view_count as number | undefined,
        payload: { ...entry },
      }));

      this.logger.log(`yt-dlp로 총 ${videos.length}개의 영상을 찾았습니다.`);
      return videos;
    } catch (error: unknown) {
      this.logger.error(
        "yt-dlp로 채널 영상 목록을 가져오는 중 오류 발생:",
        error
      );
      this.logger.log("yt-dlp가 설치되어 있지 않다면 먼저 설치해주세요.");
      return [];
    }
  }

  /**
   * 재귀적으로 영상 목록을 가져오는 함수
   */
  private async fetchChannelVideosRecursively(
    channelUrl: string,
    maxResults = Number.POSITIVE_INFINITY,
    currentResults: YoutubeVideo[] = [],
    nextPageToken: number | null = null,
    retries = 3
  ): Promise<YoutubeVideo[]> {
    if (currentResults.length >= maxResults) {
      this.logger.log(`목표 개수(${maxResults})에 도달했습니다.`);
      // maxResults로 잘라내지 않고 모든 결과를 반환
      return currentResults;
    }

    try {
      const options: Record<string, unknown> = {
        dumpSingleJson: true,
        flatPlaylist: true,
        skipDownload: true,
        noCheckCertificates: true,
        noWarnings: true,
        extractorArgs: "youtube:player_client=web",
      };

      // 페이지 토큰이 있으면 추가
      if (nextPageToken) {
        options.playlistStart = nextPageToken;
      }

      const result = (await youtubedlExec.youtubeDl(
        `${channelUrl}/videos`,
        options
      )) as YoutubeDlResult;

      if (!result.entries || result.entries.length === 0) {
        this.logger.log("더 이상 영상이 없습니다.");
        return currentResults;
      }

      const videos = result.entries.map((entry) => ({
        id: entry.id,
        title: entry.title,
        url: `https://www.youtube.com/watch?v=${entry.id}`,
        thumbnail: entry.thumbnail,
        description: entry.description || "",
        // uploadDate는 데이터가 내려오지 않으므로 제거
        duration: entry.duration,
        viewCount: entry.view_count,
        payload: { ...entry },
      }));

      this.logger.log(
        `${videos.length}개 영상을 더 가져왔습니다. 현재 총 ${currentResults.length + videos.length}개`
      );

      // 새 결과 추가
      const newResults = [...currentResults, ...videos];

      // 다음 페이지 호출 전 지연
      await this.delay(3000);

      // 재귀적으로 다음 페이지 가져오기
      // 마지막 영상의 인덱스 + 1을 다음 시작점으로 사용
      const nextStart = newResults.length + 1;
      return this.fetchChannelVideosRecursively(
        channelUrl,
        maxResults,
        newResults,
        nextStart,
        retries
      );
    } catch (error: unknown) {
      this.logger.error("재귀적 영상 가져오기 중 오류 발생:", error);

      if (retries <= 0) {
        this.logger.log(
          "최대 재시도 횟수를 초과했습니다. 현재까지 가져온 결과를 반환합니다."
        );
        return currentResults;
      }

      this.logger.log(
        `${5 - retries}번째 재시도... ${5}초 후에 다시 시도합니다.`
      );
      await this.delay(5000);
      return this.fetchChannelVideosRecursively(
        channelUrl,
        maxResults,
        currentResults,
        nextPageToken,
        retries - 1
      );
    }
  }

  // 방법 1: 기본 구현
  private async fetchVideosMethod1(
    channelUrl: string,
    maxVideos = 200
  ): Promise<YoutubeVideo[]> {
    try {
      const options = {
        dumpSingleJson: true,
        flatPlaylist: true,
        playlistEnd: maxVideos,
        skipDownload: true,
        noCheckCertificates: true,
        noWarnings: true,
      };

      // '/videos' 접미사 추가
      const videosUrl = `${channelUrl}/videos`;

      try {
        const result = (await youtubedlExec.youtubeDl(
          videosUrl,
          options
        )) as YoutubeDlResult;

        if (!result.entries || result.entries.length === 0) {
          this.logger.log("영상을 찾을 수 없습니다.");
          return [];
        }

        return result.entries.map((entry) => ({
          id: entry.id,
          title: entry.title,
          url: `https://www.youtube.com/watch?v=${entry.id}`,
          thumbnail: entry.thumbnail,
          description: entry.description || "",
          // uploadDate는 데이터가 내려오지 않으므로 제거
          duration: entry.duration,
          viewCount: entry.view_count,
          payload: { ...entry },
        }));
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "알 수 없는 오류";
        this.logger.log("방법 1 오류:", errorMessage);
        return [];
      }
    } catch (error: unknown) {
      this.logger.error("방법 1 실행 중 오류 발생:", error);
      return [];
    }
  }

  // 방법 2: playlist 매개변수 사용
  private async fetchVideosMethod2(
    channelUrl: string,
    maxVideos = 200
  ): Promise<YoutubeVideo[]> {
    try {
      // 채널 ID 추출 시도
      let channelId = "";

      if (channelUrl.includes("/channel/")) {
        channelId = channelUrl.split("/channel/")[1].split("/")[0];
      } else {
        try {
          // 채널 정보 가져와서 ID 추출
          const info = (await youtubedlExec.youtubeDl(channelUrl, {
            dumpSingleJson: true,
            skipDownload: true,
            noCheckCertificates: true,
            noWarnings: true,
            flatPlaylist: true,
            playlistItems: "1",
          })) as YoutubeDlResult;

          if (info.channel_id) {
            channelId = info.channel_id;
          }
        } catch {
          this.logger.log("채널 ID를 가져올 수 없습니다.");
        }
      }

      // 채널 ID가 있으면 재생목록 URL 구성
      let playlistUrl: string;
      if (channelId) {
        playlistUrl = `https://www.youtube.com/playlist?list=UU${channelId.substring(2)}`;
        this.logger.log(`채널 업로드 재생목록 URL: ${playlistUrl}`);
      } else {
        playlistUrl = `${channelUrl}/videos`;
      }

      const options = {
        dumpSingleJson: true,
        flatPlaylist: true,
        playlistEnd: maxVideos,
        skipDownload: true,
        noCheckCertificates: true,
        noWarnings: true,
      };

      try {
        const result = (await youtubedlExec.youtubeDl(
          playlistUrl,
          options
        )) as YoutubeDlResult;

        if (!result.entries || result.entries.length === 0) {
          this.logger.log("영상을 찾을 수 없습니다.");
          return [];
        }

        return result.entries.map((entry) => ({
          id: entry.id,
          title: entry.title,
          url: `https://www.youtube.com/watch?v=${entry.id}`,
          thumbnail: entry.thumbnail,
          description: entry.description || "",
          // uploadDate는 데이터가 내려오지 않으므로 제거
          duration: entry.duration,
          viewCount: entry.view_count,
          payload: { ...entry },
        }));
      } catch (error: unknown) {
        const errorMessage =
          error instanceof Error ? error.message : "알 수 없는 오류";
        this.logger.log("방법 2 오류:", errorMessage);
        return [];
      }
    } catch (error: unknown) {
      this.logger.error("방법 2 실행 중 오류 발생:", error);
      return [];
    }
  }

  /**
   * 플레이리스트 URL에서 플레이리스트 ID 추출
   */
  private extractPlaylistId(playlistUrl: string): string {
    try {
      const url = new URL(playlistUrl);
      const listParam = url.searchParams.get("list");
      if (!listParam) {
        throw new Error("플레이리스트 ID를 찾을 수 없습니다.");
      }
      return listParam;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      this.logger.error(`플레이리스트 URL 파싱 오류: ${errorMessage}`);
      throw new Error("유효하지 않은 플레이리스트 URL입니다.");
    }
  }

  /**
   * 플레이리스트의 모든 비디오를 가져오는 메서드
   */
  async getPlaylistVideos(
    playlistUrl: string,
    includeDetailedInfo = false
  ): Promise<YoutubeVideo[]> {
    this.logger.log(
      `플레이리스트에서 비디오를 가져옵니다: ${playlistUrl}, 상세 정보 포함: ${includeDetailedInfo}`
    );

    try {
      // 플레이리스트 ID 추출
      const playlistId = this.extractPlaylistId(playlistUrl);
      this.logger.log(`추출된 플레이리스트 ID: ${playlistId}`);

      if (includeDetailedInfo) {
        // 상세 정보 포함 모드 (느림)
        this.logger.log(
          "상세 정보 포함 모드: 업로드 날짜 등 세부 정보를 가져옵니다..."
        );
        return await this.getDetailedPlaylistVideos(playlistUrl);
      }

      // 빠른 모드 (기본)
      this.logger.log("빠른 모드: 기본 정보만 가져옵니다...");

      // 먼저 yt-dlp 직접 사용을 시도 (더 안정적)
      try {
        this.logger.log("yt-dlp 직접 사용을 먼저 시도합니다...");
        const videos = await this.getPlaylistVideosWithYtDlp(playlistUrl);
        if (videos.length > 0) {
          return videos;
        }
      } catch (ytDlpError: unknown) {
        const ytDlpErrorMessage =
          ytDlpError instanceof Error ? ytDlpError.message : "알 수 없는 오류";
        this.logger.warn(`yt-dlp 직접 사용 실패: ${ytDlpErrorMessage}`);
      }

      // youtube-dl-exec를 사용한 대체 방법
      this.logger.log("youtube-dl-exec를 사용합니다...");

      // 다양한 옵션으로 시도
      const optionSets = [
        // 옵션 세트 1: 기본 flat playlist
        {
          dumpSingleJson: true,
          flatPlaylist: true,
          skipDownload: true,
          quiet: true,
          noWarnings: true,
          playlistEnd: 1000,
        },
        // 옵션 세트 2: extractFlat 없이
        {
          dumpSingleJson: true,
          skipDownload: true,
          quiet: true,
          noWarnings: true,
          playlistEnd: 1000,
        },
        // 옵션 세트 3: 간단한 옵션
        {
          flatPlaylist: true,
          dumpSingleJson: true,
          skipDownload: true,
        },
      ];

      for (let i = 0; i < optionSets.length; i++) {
        try {
          this.logger.log(`옵션 세트 ${i + 1}로 시도합니다...`);

          const result = (await youtubedlExec.exec(
            playlistUrl,
            optionSets[i]
          )) as YoutubeDlResult;

          this.logger.log(
            `결과 타입: ${typeof result}, entries 존재: ${!!result?.entries}`
          );
          if (result?.entries) {
            this.logger.log(`entries 길이: ${result.entries.length}`);
            this.logger.log("첫 번째 entry:", result.entries[0]);
          }

          if (result?.entries && result.entries.length > 0) {
            const videos = result.entries.map((entry) => ({
              id: entry.id,
              title: entry.title || "제목 없음",
              url: `https://www.youtube.com/watch?v=${entry.id}`,
              thumbnail: entry.thumbnail,
              description: entry.description,
              // uploadDate는 데이터가 내려오지 않으므로 제거
              duration: entry.duration,
              viewCount: entry.view_count,
              payload: { ...entry },
            }));

            this.logger.log(
              `옵션 세트 ${i + 1}로 ${videos.length}개의 비디오를 가져왔습니다.`
            );
            return videos;
          }
        } catch (optionError: unknown) {
          const optionErrorMessage =
            optionError instanceof Error
              ? optionError.message
              : "알 수 없는 오류";
          this.logger.warn(`옵션 세트 ${i + 1} 실패: ${optionErrorMessage}`);
        }
      }

      this.logger.warn("모든 youtube-dl-exec 옵션이 실패했습니다.");
      return [];
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      this.logger.error(`플레이리스트 비디오 가져오기 오류: ${errorMessage}`);
      throw new Error(
        `플레이리스트 비디오를 가져올 수 없습니다: ${errorMessage}`
      );
    }
  }

  /**
   * 상세 정보를 포함한 플레이리스트 비디오 가져오기 (느림)
   */
  private async getDetailedPlaylistVideos(
    playlistUrl: string
  ): Promise<YoutubeVideo[]> {
    try {
      const command = `yt-dlp --dump-single-json "${playlistUrl}"`;
      this.logger.log(`상세 정보 명령어 실행: ${command}`);

      const { stdout } = await execAsyncWithLargeBuffer(command);
      const result = JSON.parse(stdout) as {
        entries?: Array<Record<string, unknown>>;
      };

      if (result.entries && result.entries.length > 0) {
        const videos = result.entries.map((entry) =>
          this.parseVideoEntry(entry)
        );
        this.logger.log(
          `상세 모드로 ${videos.length}개의 비디오를 가져왔습니다 (업로드 날짜 포함).`
        );
        return videos;
      }

      this.logger.warn("상세 모드에서 비디오를 찾을 수 없습니다.");
      return [];
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      this.logger.error(`상세 플레이리스트 가져오기 오류: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * yt-dlp를 직접 사용하여 플레이리스트 비디오 가져오기
   */
  private async getPlaylistVideosWithYtDlp(
    playlistUrl: string
  ): Promise<YoutubeVideo[]> {
    try {
      // 여러 명령어 형태로 시도
      const commands = [
        `yt-dlp --flat-playlist --print-json "${playlistUrl}"`,
        `yt-dlp --flat-playlist --dump-single-json "${playlistUrl}"`,
        `yt-dlp -J --flat-playlist "${playlistUrl}"`,
        `yt-dlp --dump-json --flat-playlist "${playlistUrl}"`,
      ];

      for (let i = 0; i < commands.length; i++) {
        try {
          this.logger.log(`yt-dlp 명령어 ${i + 1} 시도: ${commands[i]}`);
          const { stdout } = await execAsyncWithLargeBuffer(commands[i]);

          if (!stdout.trim()) {
            this.logger.warn(`명령어 ${i + 1}: 빈 출력`);
            continue;
          }

          let videos: YoutubeVideo[] = [];

          if (
            commands[i].includes("--dump-single-json") ||
            commands[i].includes("-J")
          ) {
            // 단일 JSON 응답 처리
            try {
              const result = JSON.parse(stdout) as {
                entries?: Array<Record<string, unknown>>;
              };
              if (result.entries && result.entries.length > 0) {
                videos = result.entries.map((entry) =>
                  this.parseVideoEntry(entry)
                );
                this.logger.log(
                  `명령어 ${i + 1}로 ${videos.length}개 비디오 파싱 완료`
                );
              }
            } catch {
              this.logger.warn(`명령어 ${i + 1}: JSON 파싱 실패`);
              continue;
            }
          } else {
            // 줄별 JSON 응답 처리
            const lines = stdout
              .trim()
              .split("\n")
              .filter((line) => line.trim());
            this.logger.log(`명령어 ${i + 1}로 ${lines.length}개 라인 받음`);

            for (const line of lines) {
              try {
                const entry = JSON.parse(line) as Record<string, unknown>;
                videos.push(this.parseVideoEntry(entry));
              } catch (parseError: unknown) {
                const parseErrorMessage =
                  parseError instanceof Error
                    ? parseError.message
                    : "알 수 없는 파싱 오류";
                this.logger.warn(`라인 파싱 오류 무시: ${parseErrorMessage}`);
              }
            }
          }

          if (videos.length > 0) {
            this.logger.log(
              `yt-dlp 명령어 ${i + 1}로 ${videos.length}개의 플레이리스트 비디오를 가져왔습니다.`
            );
            return videos;
          }
        } catch (cmdError: unknown) {
          const cmdErrorMessage =
            cmdError instanceof Error ? cmdError.message : "알 수 없는 오류";
          this.logger.warn(`yt-dlp 명령어 ${i + 1} 실패: ${cmdErrorMessage}`);
        }
      }

      throw new Error("모든 yt-dlp 명령어가 실패했습니다.");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      this.logger.error(`yt-dlp 플레이리스트 가져오기 오류: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * 비디오 엔트리를 파싱하는 헬퍼 메서드
   */
  private parseVideoEntry(entry: Record<string, unknown>): YoutubeVideo {
    const id = typeof entry.id === "string" ? entry.id : "";
    const title = typeof entry.title === "string" ? entry.title : "제목 없음";

    return {
      id,
      title,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail:
        typeof entry.thumbnail === "string" ? entry.thumbnail : undefined,
      description:
        typeof entry.description === "string" ? entry.description : undefined,
      // uploadDate는 데이터가 내려오지 않으므로 제거
      duration: typeof entry.duration === "number" ? entry.duration : undefined,
      viewCount:
        typeof entry.view_count === "number" ? entry.view_count : undefined,
      payload: { ...entry },
    };
  }

  /**
   * playlistStart와 playlistEnd를 이용하여 페이지네이션으로 채널 비디오 목록을 가져오는 메서드
   * @param channelUrl 채널 URL
   * @param start 시작 인덱스 (1부터 시작)
   * @param end 끝 인덱스 (포함)
   * @returns 비디오 목록
   */
  async getChannelVideosPaginated(
    channelUrl: string,
    start: number,
    end: number
  ): Promise<YoutubeVideo[]> {
    this.logger.log(
      `페이지네이션으로 채널 비디오 가져오기: ${channelUrl}, start: ${start}, end: ${end}`
    );

    // 파라미터 재할당 방지를 위해 로컬 변수 사용
    let adjustedStart = start;
    let adjustedEnd = end;

    if (adjustedStart < 1) {
      this.logger.warn("start 값이 1보다 작습니다. 1로 조정합니다.");
      adjustedStart = 1;
    }

    if (adjustedEnd < adjustedStart) {
      this.logger.warn(
        `end 값(${adjustedEnd})이 start 값(${adjustedStart})보다 작습니다. start + 50으로 조정합니다.`
      );
      adjustedEnd = adjustedStart + 50;
    }

    try {
      const options = {
        dumpSingleJson: true,
        flatPlaylist: true,
        playlistStart: adjustedStart,
        playlistEnd: adjustedEnd,
        skipDownload: true,
        noCheckCertificates: true,
        noWarnings: true,
      };

      // '/videos' 접미사 추가
      const videosUrl = `${channelUrl}/videos`;

      this.logger.log(
        `youtube-dl-exec 실행: ${videosUrl}, 옵션: playlistStart=${adjustedStart}, playlistEnd=${adjustedEnd}`
      );

      const result = (await youtubedlExec.youtubeDl(
        videosUrl,
        options
      )) as YoutubeDlResult; // youtubeDl에서 가져온 payload 모두 반환하자.

      if (!result.entries || result.entries.length === 0) {
        this.logger.log(
          `페이지네이션 결과: ${adjustedStart}-${adjustedEnd} 범위에서 영상을 찾을 수 없습니다.`
        );
        return [];
      }

      const videos = result.entries.map((entry) => ({
        id: entry.id,
        title: entry.title,
        url: `https://www.youtube.com/watch?v=${entry.id}`,

        // thumbnails 배열의 마지막 썸네일 추출 (가장 고해상도)
        thumbnail: entry.thumbnails?.at(-1)?.url || entry.thumbnail,
        description: entry.description || "",
        // uploadDate는 데이터가 내려오지 않으므로 제거
        duration: entry.duration,
        viewCount: entry.view_count,
        payload: { ...entry },
      }));

      this.logger.log(
        `페이지네이션 결과: ${adjustedStart}-${adjustedEnd} 범위에서 ${videos.length}개의 영상을 가져왔습니다.`
      );

      return videos;
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "알 수 없는 오류";
      this.logger.error(
        `페이지네이션으로 채널 비디오 가져오기 오류: ${errorMessage}`,
        error
      );
      throw new Error(
        `페이지네이션으로 채널 비디오를 가져올 수 없습니다: ${errorMessage}`
      );
    }
  }
}
