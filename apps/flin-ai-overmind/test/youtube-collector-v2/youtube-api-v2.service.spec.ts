import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { YouTubeApiV2Service } from "../../src/youtube-collector-v2/services/youtube-api-v2.service";
import { YouTubeApiCollector } from "../../src/youtube-collector-v2/collectors/youtube-api-collector";
import {
  SeedDataYoutubeChannelV2,
  RawYoutubeVideoV2,
} from "../../src/youtube-collector-v2/entities";

describe("YouTubeApiV2Service", () => {
  let service: YouTubeApiV2Service;
  let collector: YouTubeApiCollector;
  let channelRepository: ReturnType<typeof mockChannelRepository>;
  let videoRepository: ReturnType<typeof mockVideoRepository>;

  const mockChannelRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockVideoRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockCollector = {
    validateApiKey: jest.fn(),
    getChannelInfo: jest.fn(),
    getChannelVideos: jest.fn(),
    getVideoInfo: jest.fn(),
    searchVideos: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        YouTubeApiV2Service,
        {
          provide: YouTubeApiCollector,
          useValue: mockCollector,
        },
        {
          provide: getRepositoryToken(SeedDataYoutubeChannelV2),
          useValue: mockChannelRepository,
        },
        {
          provide: getRepositoryToken(RawYoutubeVideoV2),
          useValue: mockVideoRepository,
        },
      ],
    }).compile();

    service = module.get<YouTubeApiV2Service>(YouTubeApiV2Service);
    collector = module.get<YouTubeApiCollector>(YouTubeApiCollector);
    channelRepository = module.get(
      getRepositoryToken(SeedDataYoutubeChannelV2),
    );
    videoRepository = module.get(getRepositoryToken(RawYoutubeVideoV2));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("validateApiKey", () => {
    it("should validate API key successfully", async () => {
      const apiKey = "test-api-key";
      const expectedResult = { valid: true, quota: { remaining: 1000 } };

      mockCollector.validateApiKey.mockResolvedValue(expectedResult);

      const result = await service.validateApiKey(apiKey);

      expect(mockCollector.validateApiKey).toHaveBeenCalledWith(apiKey);
      expect(result).toEqual(expectedResult);
    });

    it("should handle API key validation error", async () => {
      const apiKey = "invalid-api-key";
      const error = new Error("Invalid API key");

      mockCollector.validateApiKey.mockRejectedValue(error);

      await expect(service.validateApiKey(apiKey)).rejects.toThrow(
        "Invalid API key",
      );
      expect(mockCollector.validateApiKey).toHaveBeenCalledWith(apiKey);
    });
  });

  describe("getChannelInfo", () => {
    it("should get channel info from API when not in DB", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: false };
      const channelInfo = {
        id: "UC123456789",
        title: "Test Channel",
        description: "Test Description",
        subscriberCount: 1000,
      };

      mockChannelRepository.findOne.mockResolvedValue(null);
      mockCollector.getChannelInfo.mockResolvedValue(channelInfo);
      mockChannelRepository.save.mockResolvedValue(channelInfo);

      const result = await service.getChannelInfo(channelUrl, options);

      expect(mockChannelRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getChannelInfo).toHaveBeenCalledWith(channelUrl);
      expect(mockChannelRepository.save).toHaveBeenCalled();
      expect(result).toEqual(channelInfo);
    });

    it("should get channel info from DB when onlyFromDB is true", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: true };
      const channelInfo = {
        id: "UC123456789",
        title: "Test Channel",
        description: "Test Description",
        subscriberCount: 1000,
      };

      mockChannelRepository.findOne.mockResolvedValue(channelInfo);

      const result = await service.getChannelInfo(channelUrl, options);

      expect(mockChannelRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getChannelInfo).not.toHaveBeenCalled();
      expect(result).toEqual(channelInfo);
    });

    it("should not save to DB when usingSaveDB is false", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: false, onlyFromDB: false };
      const channelInfo = {
        id: "UC123456789",
        title: "Test Channel",
        description: "Test Description",
        subscriberCount: 1000,
      };

      mockChannelRepository.findOne.mockResolvedValue(null);
      mockCollector.getChannelInfo.mockResolvedValue(channelInfo);

      const result = await service.getChannelInfo(channelUrl, options);

      expect(mockCollector.getChannelInfo).toHaveBeenCalledWith(channelUrl);
      expect(mockChannelRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(channelInfo);
    });
  });

  describe("getChannelVideos", () => {
    it("should get channel videos successfully", async () => {
      const channelId = "UC123456789";
      const options = { maxResults: 50, usingSaveDB: true };
      const videos = [
        { id: "video1", title: "Video 1" },
        { id: "video2", title: "Video 2" },
      ];

      mockCollector.getChannelVideos.mockResolvedValue(videos);
      mockVideoRepository.save.mockResolvedValue(videos);

      const result = await service.getChannelVideos(channelId, options);

      expect(mockCollector.getChannelVideos).toHaveBeenCalledWith(
        channelId,
        options,
      );
      expect(mockVideoRepository.save).toHaveBeenCalled();
      expect(result).toEqual(videos);
    });

    it("should handle empty video list", async () => {
      const channelId = "UC123456789";
      const options = { maxResults: 50, usingSaveDB: true };

      mockCollector.getChannelVideos.mockResolvedValue([]);

      const result = await service.getChannelVideos(channelId, options);

      expect(mockCollector.getChannelVideos).toHaveBeenCalledWith(
        channelId,
        options,
      );
      expect(mockVideoRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("getVideoInfo", () => {
    it("should get video info successfully", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=test123";
      const options = { usingSaveDB: true };
      const videoInfo = {
        id: "test123",
        title: "Test Video",
        description: "Test Description",
        duration: "PT10M30S",
        viewCount: 1000,
      };

      mockVideoRepository.findOne.mockResolvedValue(null);
      mockCollector.getVideoInfo.mockResolvedValue(videoInfo);
      mockVideoRepository.save.mockResolvedValue(videoInfo);

      const result = await service.getVideoInfo(videoUrl, options);

      expect(mockVideoRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getVideoInfo).toHaveBeenCalledWith(videoUrl);
      expect(mockVideoRepository.save).toHaveBeenCalled();
      expect(result).toEqual(videoInfo);
    });

    it("should return existing video from DB when found", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=test123";
      const options = { usingSaveDB: true };
      const videoInfo = {
        id: "test123",
        title: "Test Video",
        description: "Test Description",
        duration: "PT10M30S",
        viewCount: 1000,
      };

      mockVideoRepository.findOne.mockResolvedValue(videoInfo);

      const result = await service.getVideoInfo(videoUrl, options);

      expect(mockVideoRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getVideoInfo).not.toHaveBeenCalled();
      expect(result).toEqual(videoInfo);
    });
  });

  describe("searchVideos", () => {
    it("should search videos successfully", async () => {
      const query = "test query";
      const options = { maxResults: 10, usingSaveDB: true };
      const searchResults = [
        { id: "video1", title: "Test Video 1" },
        { id: "video2", title: "Test Video 2" },
      ];

      mockCollector.searchVideos.mockResolvedValue(searchResults);
      mockVideoRepository.save.mockResolvedValue(searchResults);

      const result = await service.searchVideos(query, options);

      expect(mockCollector.searchVideos).toHaveBeenCalledWith(query, options);
      expect(mockVideoRepository.save).toHaveBeenCalled();
      expect(result).toEqual(searchResults);
    });

    it("should handle search with no results", async () => {
      const query = "nonexistent query";
      const options = { maxResults: 10, usingSaveDB: true };

      mockCollector.searchVideos.mockResolvedValue([]);

      const result = await service.searchVideos(query, options);

      expect(mockCollector.searchVideos).toHaveBeenCalledWith(query, options);
      expect(mockVideoRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe("error handling", () => {
    it("should handle API quota exceeded error", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: false };
      const quotaError = new Error("API quota exceeded");

      mockChannelRepository.findOne.mockResolvedValue(null);
      mockCollector.getChannelInfo.mockRejectedValue(quotaError);

      await expect(service.getChannelInfo(channelUrl, options)).rejects.toThrow(
        "API quota exceeded",
      );
    });

    it("should handle network error", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=test123";
      const options = { usingSaveDB: true };
      const networkError = new Error("Network error");

      mockVideoRepository.findOne.mockResolvedValue(null);
      mockCollector.getVideoInfo.mockRejectedValue(networkError);

      await expect(service.getVideoInfo(videoUrl, options)).rejects.toThrow(
        "Network error",
      );
    });
  });
});
