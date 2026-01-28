import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "../../config/config.service";

export interface YoutubeVideo {
  id: string;
  title: string;
  url: string;
  thumbnail?: string;
  description?: string;
  uploadDate: string;
  duration?: number;
  viewCount?: number;
  channelId: string;
  channelTitle: string;
}

export interface YoutubeChannelResponse {
  videos: YoutubeVideo[];
  totalVideos: number;
  nextPageToken?: string;
  hasMore: boolean;
}

export interface YoutubeApiConfig {
  apiKey?: string;
  baseUrl: string;
  maxResultsPerPage: number;
  maxRetries: number;
  retryDelay: number;
}

@Injectable()
export class YoutubeApiService {
  private readonly logger = new Logger(YoutubeApiService.name);
  private readonly config: YoutubeApiConfig;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.youtube.apiKey;
    if (!apiKey) {
      this.logger.warn(
        "YouTube API 키가 설정되지 않았습니다. API 기능을 사용할 수 없습니다.",
      );
    }

    this.config = {
      apiKey,
      baseUrl: "https://www.googleapis.com/youtube/v3",
      maxResultsPerPage: 50, // YouTube API 최대값
      maxRetries: 3,
      retryDelay: 1000,
    };
  }

  /**
   * 채널 ID로 채널의 비디오 목록을 페이지네이션으로 가져오기
   */
  async getChannelVideos(
    channelId: string,
    maxResults = 1000,
    pageToken?: string,
  ): Promise<YoutubeChannelResponse> {
    if (!this.config.apiKey) {
      throw new Error("YouTube API 키가 설정되지 않았습니다.");
    }

    this.logger.log(
      `YouTube API로 채널 ${channelId}의 비디오 목록을 가져오는 중...`,
    );

    try {
      const url = new URL(`${this.config.baseUrl}/search`);
      url.searchParams.set("part", "snippet");
      url.searchParams.set("channelId", channelId);
      url.searchParams.set(
        "maxResults",
        this.config.maxResultsPerPage.toString(),
      );
      url.searchParams.set("order", "date");
      url.searchParams.set("type", "video");
      url.searchParams.set("key", this.config.apiKey!);

      if (pageToken) {
        url.searchParams.set("pageToken", pageToken);
      }

      const response = await this.makeApiRequest(url.toString());

      if (!response.items || response.items.length === 0) {
        this.logger.log("채널에서 비디오를 찾을 수 없습니다.");
        return {
          videos: [],
          totalVideos: 0,
          hasMore: false,
        };
      }

      const videos = await this.enrichVideosWithDetails(response.items);

      this.logger.log(`총 ${videos.length}개의 비디오를 가져왔습니다.`);

      return {
        videos,
        totalVideos: videos.length,
        nextPageToken: response.nextPageToken,
        hasMore: !!response.nextPageToken && videos.length < maxResults,
      };
    } catch (error) {
      this.logger.error("YouTube API 호출 중 오류 발생:", error);
      throw new Error(
        `채널 비디오 목록을 가져올 수 없습니다: ${error.message}`,
      );
    }
  }

  /**
   * 채널 URL에서 채널 ID 추출
   */
  async extractChannelIdFromUrl(channelUrl: string): Promise<string> {
    this.logger.log(`채널 URL에서 ID를 추출하는 중: ${channelUrl}`);

    // URL 패턴별로 채널 ID 추출
    const patterns = [
      /\/channel\/([a-zA-Z0-9_-]+)/,
      /\/c\/([a-zA-Z0-9_-]+)/,
      /\/user\/([a-zA-Z0-9_-]+)/,
      /\/@([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = channelUrl.match(pattern);
      if (match) {
        const extractedId = match[1];
        this.logger.log(`패턴으로 추출된 ID: ${extractedId}`);
        return extractedId;
      }
    }

    // 패턴으로 추출이 안되면 API로 채널 정보 조회
    try {
      const channelInfo = await this.getChannelInfo(channelUrl);
      return channelInfo.id;
    } catch (error) {
      throw new Error(`채널 ID를 추출할 수 없습니다: ${error.message}`);
    }
  }

  /**
   * 채널 정보 조회
   */
  async getChannelInfo(
    channelUrl: string,
  ): Promise<{ id: string; title: string }> {
    if (!this.config.apiKey) {
      throw new Error("YouTube API 키가 설정되지 않았습니다.");
    }

    this.logger.log(`채널 정보를 조회하는 중: ${channelUrl}`);

    try {
      const url = new URL(`${this.config.baseUrl}/search`);
      url.searchParams.set("part", "snippet");
      url.searchParams.set("q", channelUrl);
      url.searchParams.set("type", "channel");
      url.searchParams.set("maxResults", "1");
      url.searchParams.set("key", this.config.apiKey!);

      const response = await this.makeApiRequest(url.toString());

      if (!response.items || response.items.length === 0) {
        throw new Error("채널을 찾을 수 없습니다.");
      }

      const channel = response.items[0];
      return {
        id: channel.snippet.channelId,
        title: channel.snippet.channelTitle,
      };
    } catch (error) {
      this.logger.error("채널 정보 조회 중 오류:", error);
      throw error;
    }
  }

  /**
   * 모든 페이지를 순회하며 비디오 목록 가져오기
   */
  async getAllChannelVideos(
    channelId: string,
    maxResults = 1000,
  ): Promise<YoutubeVideo[]> {
    this.logger.log(
      `채널 ${channelId}의 모든 비디오를 가져오는 중 (최대 ${maxResults}개)...`,
    );

    const allVideos: YoutubeVideo[] = [];
    let nextPageToken: string | undefined;
    let totalFetched = 0;

    do {
      const response = await this.getChannelVideos(
        channelId,
        maxResults - totalFetched,
        nextPageToken,
      );

      allVideos.push(...response.videos);
      totalFetched += response.videos.length;
      nextPageToken = response.nextPageToken;

      this.logger.log(
        `현재까지 ${totalFetched}개 비디오 수집 완료. 다음 페이지: ${!!nextPageToken}`,
      );

      // API 제한 방지를 위한 지연
      if (nextPageToken) {
        await this.delay(this.config.retryDelay);
      }
    } while (nextPageToken && totalFetched < maxResults);

    this.logger.log(`총 ${allVideos.length}개의 비디오를 수집했습니다.`);

    return allVideos.slice(0, maxResults);
  }

  /**
   * 비디오 상세 정보로 보강
   */
  private async enrichVideosWithDetails(
    searchItems: any[],
  ): Promise<YoutubeVideo[]> {
    const videoIds = searchItems.map((item) => item.id.videoId);

    try {
      // 비디오 상세 정보 조회
      const details = await this.getVideosDetails(videoIds);

      return searchItems.map((item) => {
        const detail = details.find((d) => d.id === item.id.videoId);

        return {
          id: item.id.videoId,
          title: item.snippet.title,
          url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
          thumbnail: item.snippet.thumbnails?.high?.url,
          description: item.snippet.description,
          uploadDate: item.snippet.publishedAt,
          duration: detail?.duration,
          viewCount: detail?.viewCount,
          channelId: item.snippet.channelId,
          channelTitle: item.snippet.channelTitle,
        };
      });
    } catch (error) {
      this.logger.warn("비디오 상세 정보 조회 실패, 기본 정보만 반환:", error);

      // 상세 정보 없이 기본 정보만 반환
      return searchItems.map((item) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        thumbnail: item.snippet.thumbnails?.high?.url,
        description: item.snippet.description,
        uploadDate: item.snippet.publishedAt,
        duration: undefined,
        viewCount: undefined,
        channelId: item.snippet.channelId,
        channelTitle: item.snippet.channelTitle,
      }));
    }
  }

  /**
   * 비디오 상세 정보 조회
   */
  private async getVideosDetails(videoIds: string[]): Promise<any[]> {
    if (videoIds.length === 0) return [];

    try {
      const url = new URL(`${this.config.baseUrl}/videos`);
      url.searchParams.set("part", "contentDetails,statistics");
      url.searchParams.set("id", videoIds.join(","));
      url.searchParams.set("key", this.config.apiKey!);

      const response = await this.makeApiRequest(url.toString());

      if (!response.items) return [];

      return response.items.map((item: any) => ({
        id: item.id,
        duration: this.parseDuration(item.contentDetails.duration),
        viewCount: parseInt(item.statistics.viewCount) || 0,
      }));
    } catch (error) {
      this.logger.error("비디오 상세 정보 조회 중 오류:", error);
      throw error;
    }
  }

  /**
   * ISO 8601 duration을 초 단위로 변환
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;

    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    const seconds = parseInt(match[3]) || 0;

    return hours * 3600 + minutes * 60 + seconds;
  }

  /**
   * API 요청 실행 (재시도 로직 포함)
   */
  private async makeApiRequest(url: string, retries = 0): Promise<any> {
    try {
      this.logger.debug(`API 요청: ${url}`);

      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(`YouTube API 오류: ${data.error.message}`);
      }

      return data;
    } catch (error) {
      if (retries < this.config.maxRetries) {
        this.logger.warn(
          `API 요청 실패, ${this.config.retryDelay}ms 후 재시도 (${retries + 1}/${this.config.maxRetries}):`,
          error.message,
        );
        await this.delay(this.config.retryDelay);
        return this.makeApiRequest(url, retries + 1);
      }

      throw error;
    }
  }

  /**
   * 지연 함수
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * API 키 유효성 검사
   */
  async validateApiKey(): Promise<boolean> {
    if (!this.config.apiKey) {
      this.logger.error("YouTube API 키가 설정되지 않았습니다.");
      return false;
    }

    try {
      const apiKey = this.config.apiKey;
      const url = new URL(`${this.config.baseUrl}/channels`);
      url.searchParams.set("part", "snippet");
      url.searchParams.set("id", "UC_x5XG1OV2P6uZZ5FSM9Ttw"); // Google Developers 채널
      url.searchParams.set("key", apiKey);

      await this.makeApiRequest(url.toString());
      this.logger.log("YouTube API 키가 유효합니다.");
      return true;
    } catch (error) {
      this.logger.error("YouTube API 키가 유효하지 않습니다:", error);
      return false;
    }
  }
}
