import { Test, TestingModule } from "@nestjs/testing";
import { YouTubeApiV2Controller } from "../../../src/youtube-collector-v2/controllers/youtube-api-v2.controller";
import { YouTubeApiV2Service } from "../../../src/youtube-collector-v2/services/youtube-api-v2.service";

describe("YouTubeApiV2Controller", () => {
  let controller: YouTubeApiV2Controller;
  let service: YouTubeApiV2Service;

  const mockService = {
    validateApiKey: jest.fn(),
    getChannelInfo: jest.fn(),
    getChannelVideos: jest.fn(),
    getVideoInfo: jest.fn(),
    searchVideos: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [YouTubeApiV2Controller],
      providers: [
        {
          provide: YouTubeApiV2Service,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<YouTubeApiV2Controller>(YouTubeApiV2Controller);
    service = module.get<YouTubeApiV2Service>(YouTubeApiV2Service);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("validateApiKey", () => {
    it("should validate API key successfully", async () => {
      const apiKey = "test-api-key";
      const expectedResult = { valid: true, quota: { remaining: 1000 } };

      mockService.validateApiKey.mockResolvedValue(expectedResult);

      const result = await controller.validateApiKey({ apiKey });

      expect(mockService.validateApiKey).toHaveBeenCalledWith(apiKey);
      expect(result).toEqual(expectedResult);
    });

    it("should handle API key validation error", async () => {
      const apiKey = "invalid-api-key";
      const error = new Error("Invalid API key");

      mockService.validateApiKey.mockRejectedValue(error);

      await expect(controller.validateApiKey({ apiKey })).rejects.toThrow(
        "Invalid API key",
      );
    });
  });

  describe("getChannelInfo", () => {
    it("should get channel info successfully", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: false };
      const channelInfo = {
        id: "UC123456789",
        title: "Test Channel",
        description: "Test Description",
        subscriberCount: 1000,
      };

      mockService.getChannelInfo.mockResolvedValue(channelInfo);

      const result = await controller.getChannelInfo(channelUrl, options);

      expect(mockService.getChannelInfo).toHaveBeenCalledWith(
        channelUrl,
        options,
      );
      expect(result).toEqual(channelInfo);
    });

    it("should handle channel info retrieval error", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: false };
      const error = new Error("Channel not found");

      mockService.getChannelInfo.mockRejectedValue(error);

      await expect(
        controller.getChannelInfo(channelUrl, options),
      ).rejects.toThrow("Channel not found");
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

      mockService.getChannelVideos.mockResolvedValue(videos);

      const result = await controller.getChannelVideos(channelId, options);

      expect(mockService.getChannelVideos).toHaveBeenCalledWith(
        channelId,
        options,
      );
      expect(result).toEqual(videos);
    });

    it("should handle empty video list", async () => {
      const channelId = "UC123456789";
      const options = { maxResults: 50, usingSaveDB: true };

      mockService.getChannelVideos.mockResolvedValue([]);

      const result = await controller.getChannelVideos(channelId, options);

      expect(mockService.getChannelVideos).toHaveBeenCalledWith(
        channelId,
        options,
      );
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

      mockService.getVideoInfo.mockResolvedValue(videoInfo);

      const result = await controller.getVideoInfo(videoUrl, options);

      expect(mockService.getVideoInfo).toHaveBeenCalledWith(videoUrl, options);
      expect(result).toEqual(videoInfo);
    });

    it("should handle video info retrieval error", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=test123";
      const options = { usingSaveDB: true };
      const error = new Error("Video not found");

      mockService.getVideoInfo.mockRejectedValue(error);

      await expect(controller.getVideoInfo(videoUrl, options)).rejects.toThrow(
        "Video not found",
      );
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

      mockService.searchVideos.mockResolvedValue(searchResults);

      const result = await controller.searchVideos(query, options);

      expect(mockService.searchVideos).toHaveBeenCalledWith(query, options);
      expect(result).toEqual(searchResults);
    });

    it("should handle search with no results", async () => {
      const query = "nonexistent query";
      const options = { maxResults: 10, usingSaveDB: true };

      mockService.searchVideos.mockResolvedValue([]);

      const result = await controller.searchVideos(query, options);

      expect(mockService.searchVideos).toHaveBeenCalledWith(query, options);
      expect(result).toEqual([]);
    });
  });

  describe("error handling", () => {
    it("should handle API quota exceeded error", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const options = { usingSaveDB: true, onlyFromDB: false };
      const quotaError = new Error("API quota exceeded");

      mockService.getChannelInfo.mockRejectedValue(quotaError);

      await expect(
        controller.getChannelInfo(channelUrl, options),
      ).rejects.toThrow("API quota exceeded");
    });

    it("should handle network error", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=test123";
      const options = { usingSaveDB: true };
      const networkError = new Error("Network error");

      mockService.getVideoInfo.mockRejectedValue(networkError);

      await expect(controller.getVideoInfo(videoUrl, options)).rejects.toThrow(
        "Network error",
      );
    });
  });
});
