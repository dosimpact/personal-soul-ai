import { Test, TestingModule } from "@nestjs/testing";
import { TypeOrmModule } from "@nestjs/typeorm";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { YouTubeApiV2Service } from "../../../src/youtube-collector-v2/services/youtube-api-v2.service";
import { YouTubeScriptV2Service } from "../../../src/youtube-collector-v2/services/youtube-script-v2.service";
import { YouTubeFrameV2Service } from "../../../src/youtube-collector-v2/services/youtube-frame-v2.service";
import { YouTubeApiCollector } from "../../../src/youtube-collector-v2/collectors/youtube-api-collector";
import { YouTubeScriptCollector } from "../../../src/youtube-collector-v2/collectors/youtube-script-collector";
import { YouTubeFrameCollector } from "../../../src/youtube-collector-v2/collectors/youtube-frame-collector";
import {
  SeedDataYoutubeChannelV2,
  RawYoutubeVideoV2,
  RawDataYoutubeVideoScriptV2,
  YoutubeFrameCaptureV2,
} from "../../../src/youtube-collector-v2/entities";

describe("YouTube Collector V2 - Database Integration", () => {
  let module: TestingModule;
  let apiService: YouTubeApiV2Service;
  let scriptService: YouTubeScriptV2Service;
  let frameService: YouTubeFrameV2Service;
  let channelRepository: Repository<SeedDataYoutubeChannelV2>;
  let videoRepository: Repository<RawYoutubeVideoV2>;
  let scriptRepository: Repository<RawDataYoutubeVideoScriptV2>;
  let frameRepository: Repository<YoutubeFrameCaptureV2>;

  const mockApiCollector = {
    validateApiKey: jest.fn(),
    getChannelInfo: jest.fn(),
    getChannelVideos: jest.fn(),
    getVideoInfo: jest.fn(),
    searchVideos: jest.fn(),
  };

  const mockScriptCollector = {
    getAvailableTranscripts: jest.fn(),
    getTranscript: jest.fn(),
    getAllTranscripts: jest.fn(),
    processTranscript: jest.fn(),
  };

  const mockFrameCollector = {
    getThumbnail: jest.fn(),
    captureFrame: jest.fn(),
    captureMultipleFrames: jest.fn(),
    processImage: jest.fn(),
    saveImage: jest.fn(),
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: "postgres",
          host: process.env.DB_HOST || "localhost",
          port: Number.parseInt(process.env.DB_PORT) || 5432,
          username: process.env.DB_USERNAME || "postgres",
          password: process.env.DB_PASSWORD || "password",
          database: process.env.DB_DATABASE || "youtube_collector_test",
          entities: [
            SeedDataYoutubeChannelV2,
            RawYoutubeVideoV2,
            RawDataYoutubeVideoScriptV2,
            YoutubeFrameCaptureV2,
          ],
          synchronize: true, // 테스트용으로만 사용
          logging: false,
        }),
        TypeOrmModule.forFeature([
          SeedDataYoutubeChannelV2,
          RawYoutubeVideoV2,
          RawDataYoutubeVideoScriptV2,
          YoutubeFrameCaptureV2,
        ]),
      ],
      providers: [
        YouTubeApiV2Service,
        YouTubeScriptV2Service,
        YouTubeFrameV2Service,
        {
          provide: YouTubeApiCollector,
          useValue: mockApiCollector,
        },
        {
          provide: YouTubeScriptCollector,
          useValue: mockScriptCollector,
        },
        {
          provide: YouTubeFrameCollector,
          useValue: mockFrameCollector,
        },
      ],
    }).compile();

    apiService = module.get<YouTubeApiV2Service>(YouTubeApiV2Service);
    scriptService = module.get<YouTubeScriptV2Service>(YouTubeScriptV2Service);
    frameService = module.get<YouTubeFrameV2Service>(YouTubeFrameV2Service);
    channelRepository = module.get<Repository<SeedDataYoutubeChannelV2>>(
      getRepositoryToken(SeedDataYoutubeChannelV2),
    );
    videoRepository = module.get<Repository<RawYoutubeVideoV2>>(
      getRepositoryToken(RawYoutubeVideoV2),
    );
    scriptRepository = module.get<Repository<RawDataYoutubeVideoScriptV2>>(
      getRepositoryToken(RawDataYoutubeVideoScriptV2),
    );
    frameRepository = module.get<Repository<YoutubeFrameCaptureV2>>(
      getRepositoryToken(YoutubeFrameCaptureV2),
    );
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(async () => {
    // 테스트 데이터 정리
    await frameRepository.clear();
    await scriptRepository.clear();
    await videoRepository.clear();
    await channelRepository.clear();
    jest.clearAllMocks();
  });

  describe("Channel Entity Operations", () => {
    it("should save and retrieve channel information", async () => {
      const channelData = {
        channelId: "UC123456789",
        title: "Test Channel",
        description: "Test Description",
        subscriberCount: 1000,
        videoCount: 50,
        viewCount: 100000,
        customUrl: "@testchannel",
        publishedAt: new Date(),
        thumbnails: {
          default: {
            url: "https://example.com/default.jpg",
            width: 88,
            height: 88,
          },
          medium: {
            url: "https://example.com/medium.jpg",
            width: 240,
            height: 240,
          },
          high: {
            url: "https://example.com/high.jpg",
            width: 800,
            height: 800,
          },
        },
        country: "KR",
        defaultLanguage: "ko",
        topicCategories: ["Entertainment"],
        privacyStatus: "public",
        keywords: ["test", "channel"],
        unsubscribedTrailer: "video123",
        madeForKids: false,
        selfDeclaredMadeForKids: false,
      };

      const savedChannel = await channelRepository.save(channelData);
      expect(savedChannel.id).toBeDefined();
      expect(savedChannel.channelId).toBe(channelData.channelId);
      expect(savedChannel.title).toBe(channelData.title);

      const retrievedChannel = await channelRepository.findOne({
        where: { channelId: channelData.channelId },
      });
      expect(retrievedChannel).toBeDefined();
      expect(retrievedChannel?.title).toBe(channelData.title);
    });

    it("should handle channel update operations", async () => {
      const channelData = {
        channelId: "UC123456789",
        title: "Original Title",
        subscriberCount: 1000,
      };

      const savedChannel = await channelRepository.save(channelData);
      const channelId = savedChannel.id;

      // 업데이트
      await channelRepository.update(channelId, {
        title: "Updated Title",
        subscriberCount: 1500,
      });

      const updatedChannel = await channelRepository.findOne({
        where: { id: channelId },
      });
      expect(updatedChannel?.title).toBe("Updated Title");
      expect(updatedChannel?.subscriberCount).toBe(1500);
    });
  });

  describe("Video Entity Operations", () => {
    it("should save and retrieve video information", async () => {
      const videoData = {
        videoId: "test123",
        channelId: "UC123456789",
        title: "Test Video",
        description: "Test Video Description",
        publishedAt: new Date(),
        duration: "PT10M30S",
        viewCount: 1000,
        likeCount: 100,
        commentCount: 50,
        tags: ["test", "video"],
        categoryId: "22",
        defaultLanguage: "ko",
        defaultAudioLanguage: "ko",
        thumbnails: {
          default: {
            url: "https://example.com/default.jpg",
            width: 120,
            height: 90,
          },
          medium: {
            url: "https://example.com/medium.jpg",
            width: 320,
            height: 180,
          },
          high: {
            url: "https://example.com/high.jpg",
            width: 480,
            height: 360,
          },
        },
        liveBroadcastContent: "none",
        contentRating: {},
        projection: "rectangular",
        hasCustomThumbnail: false,
        uploadStatus: "processed",
        privacyStatus: "public",
        license: "youtube",
        embeddable: true,
        publicStatsViewable: true,
        madeForKids: false,
        selfDeclaredMadeForKids: false,
      };

      const savedVideo = await videoRepository.save(videoData);
      expect(savedVideo.id).toBeDefined();
      expect(savedVideo.videoId).toBe(videoData.videoId);
      expect(savedVideo.title).toBe(videoData.title);

      const retrievedVideo = await videoRepository.findOne({
        where: { videoId: videoData.videoId },
      });
      expect(retrievedVideo).toBeDefined();
      expect(retrievedVideo?.title).toBe(videoData.title);
    });

    it("should handle video-channel relationship", async () => {
      // 채널 먼저 생성
      const channelData = {
        channelId: "UC123456789",
        title: "Test Channel",
        subscriberCount: 1000,
      };
      const savedChannel = await channelRepository.save(channelData);

      // 비디오 생성
      const videoData = {
        videoId: "test123",
        channelId: savedChannel.channelId,
        title: "Test Video",
        description: "Test Description",
        publishedAt: new Date(),
        duration: "PT10M30S",
        viewCount: 1000,
      };

      const savedVideo = await videoRepository.save(videoData);
      expect(savedVideo.channelId).toBe(savedChannel.channelId);

      // 채널별 비디오 조회
      const channelVideos = await videoRepository.find({
        where: { channelId: savedChannel.channelId },
      });
      expect(channelVideos).toHaveLength(1);
      expect(channelVideos[0].videoId).toBe(videoData.videoId);
    });
  });

  describe("Script Entity Operations", () => {
    it("should save and retrieve script information", async () => {
      const scriptData = {
        videoId: "test123",
        language: "ko",
        segments: [
          { start: 0, duration: 5, text: "안녕하세요" },
          { start: 5, duration: 3, text: "반갑습니다" },
        ],
        totalDuration: 8,
        segmentCount: 2,
        quality: "high",
        source: "youtube",
        isAutoGenerated: false,
        confidence: 0.95,
      };

      const savedScript = await scriptRepository.save(scriptData);
      expect(savedScript.id).toBeDefined();
      expect(savedScript.videoId).toBe(scriptData.videoId);
      expect(savedScript.language).toBe(scriptData.language);

      const retrievedScript = await scriptRepository.findOne({
        where: { videoId: scriptData.videoId, language: scriptData.language },
      });
      expect(retrievedScript).toBeDefined();
      expect(retrievedScript?.segments).toHaveLength(2);
    });

    it("should handle multiple language scripts for same video", async () => {
      const videoId = "test123";
      const koScript = {
        videoId,
        language: "ko",
        segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
        totalDuration: 5,
        segmentCount: 1,
      };

      const enScript = {
        videoId,
        language: "en",
        segments: [{ start: 0, duration: 5, text: "Hello" }],
        totalDuration: 5,
        segmentCount: 1,
      };

      await scriptRepository.save([koScript, enScript]);

      const allScripts = await scriptRepository.find({
        where: { videoId },
        order: { language: "ASC" },
      });

      expect(allScripts).toHaveLength(2);
      expect(allScripts[0].language).toBe("en");
      expect(allScripts[1].language).toBe("ko");
    });
  });

  describe("Frame Entity Operations", () => {
    it("should save and retrieve frame information", async () => {
      const frameData = {
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
        fileSize: 1024000,
        quality: "high",
        captureMethod: "youtube-dl",
        metadata: {
          fps: 30,
          bitrate: 5000,
        },
      };

      const savedFrame = await frameRepository.save(frameData);
      expect(savedFrame.id).toBeDefined();
      expect(savedFrame.videoId).toBe(frameData.videoId);
      expect(savedFrame.timestamp).toBe(frameData.timestamp);

      const retrievedFrame = await frameRepository.findOne({
        where: { videoId: frameData.videoId, timestamp: frameData.timestamp },
      });
      expect(retrievedFrame).toBeDefined();
      expect(retrievedFrame?.url).toBe(frameData.url);
    });

    it("should handle multiple frames for same video", async () => {
      const videoId = "test123";
      const frames = [
        {
          videoId,
          timestamp: 0,
          url: "/frames/test123_0.jpg",
          width: 1920,
          height: 1080,
          format: "jpg",
        },
        {
          videoId,
          timestamp: 30,
          url: "/frames/test123_30.jpg",
          width: 1920,
          height: 1080,
          format: "jpg",
        },
        {
          videoId,
          timestamp: 60,
          url: "/frames/test123_60.jpg",
          width: 1920,
          height: 1080,
          format: "jpg",
        },
      ];

      await frameRepository.save(frames);

      const videoFrames = await frameRepository.find({
        where: { videoId },
        order: { timestamp: "ASC" },
      });

      expect(videoFrames).toHaveLength(3);
      expect(videoFrames[0].timestamp).toBe(0);
      expect(videoFrames[1].timestamp).toBe(30);
      expect(videoFrames[2].timestamp).toBe(60);
    });
  });

  describe("Transaction Operations", () => {
    it("should handle transaction rollback on error", async () => {
      const channelData = {
        channelId: "UC123456789",
        title: "Test Channel",
        subscriberCount: 1000,
      };

      const videoData = {
        videoId: "test123",
        channelId: "UC123456789",
        title: "Test Video",
        description: "Test Description",
        publishedAt: new Date(),
        duration: "PT10M30S",
        viewCount: 1000,
      };

      // 트랜잭션 시작
      const queryRunner =
        channelRepository.manager.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // 채널 저장
        await queryRunner.manager.save(SeedDataYoutubeChannelV2, channelData);

        // 의도적으로 잘못된 데이터로 비디오 저장 시도 (트랜잭션 롤백)
        const invalidVideoData = { ...videoData, videoId: null }; // null videoId는 제약조건 위반
        await queryRunner.manager.save(RawYoutubeVideoV2, invalidVideoData);

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();

        // 롤백 후 데이터가 없는지 확인
        const savedChannel = await channelRepository.findOne({
          where: { channelId: channelData.channelId },
        });
        expect(savedChannel).toBeNull();
      } finally {
        await queryRunner.release();
      }
    });
  });

  describe("Query Performance", () => {
    it("should handle large dataset queries efficiently", async () => {
      // 대량의 테스트 데이터 생성
      const channels = Array.from({ length: 10 }, (_, i) => ({
        channelId: `UC${i.toString().padStart(9, "0")}`,
        title: `Channel ${i}`,
        subscriberCount: 1000 + i * 100,
      }));

      const videos = Array.from({ length: 100 }, (_, i) => ({
        videoId: `video${i.toString().padStart(3, "0")}`,
        channelId: `UC${(i % 10).toString().padStart(9, "0")}`,
        title: `Video ${i}`,
        description: `Description ${i}`,
        publishedAt: new Date(),
        duration: "PT10M30S",
        viewCount: 1000 + i * 10,
      }));

      await channelRepository.save(channels);
      await videoRepository.save(videos);

      // 성능 테스트: 채널별 비디오 수 집계
      const startTime = Date.now();
      const channelVideoCounts = await videoRepository
        .createQueryBuilder("video")
        .select("video.channelId")
        .addSelect("COUNT(*)", "videoCount")
        .groupBy("video.channelId")
        .getRawMany();
      const endTime = Date.now();

      expect(channelVideoCounts).toHaveLength(10);
      expect(endTime - startTime).toBeLessThan(1000); // 1초 이내 완료
    });
  });
});
