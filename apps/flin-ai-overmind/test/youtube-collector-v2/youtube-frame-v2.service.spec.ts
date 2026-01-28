import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { YouTubeFrameV2Service } from "../../src/youtube-collector-v2/services/youtube-frame-v2.service";
import { YouTubeFrameCollector } from "../../src/youtube-collector-v2/collectors/youtube-frame-collector";
import { YoutubeFrameCaptureV2 } from "../../src/youtube-collector-v2/entities";

describe("YouTubeFrameV2Service", () => {
  let service: YouTubeFrameV2Service;
  let collector: YouTubeFrameCollector;
  let frameRepository: ReturnType<typeof mockFrameRepository>;

  const mockFrameRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockCollector = {
    getThumbnail: jest.fn(),
    captureFrame: jest.fn(),
    captureMultipleFrames: jest.fn(),
    processImage: jest.fn(),
    saveImage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        YouTubeFrameV2Service,
        {
          provide: YouTubeFrameCollector,
          useValue: mockCollector,
        },
        {
          provide: getRepositoryToken(YoutubeFrameCaptureV2),
          useValue: mockFrameRepository,
        },
      ],
    }).compile();

    service = module.get<YouTubeFrameV2Service>(YouTubeFrameV2Service);
    collector = module.get<YouTubeFrameCollector>(YouTubeFrameCollector);
    frameRepository = module.get(getRepositoryToken(YoutubeFrameCaptureV2));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getThumbnail", () => {
    it("should get thumbnail successfully", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: true };
      const thumbnail = {
        url: "https://i.ytimg.com/vi/test123/hqdefault.jpg",
        width: 480,
        height: 360,
        format: "jpg",
      };

      mockFrameRepository.findOne.mockResolvedValue(null);
      mockCollector.getThumbnail.mockResolvedValue(thumbnail);
      mockFrameRepository.save.mockResolvedValue(thumbnail);

      const result = await service.getThumbnail(videoId, options);

      expect(mockFrameRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getThumbnail).toHaveBeenCalledWith(videoId);
      expect(mockFrameRepository.save).toHaveBeenCalled();
      expect(result).toEqual(thumbnail);
    });

    it("should return existing thumbnail from DB when found", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: true };
      const thumbnail = {
        videoId: "test123",
        url: "https://i.ytimg.com/vi/test123/hqdefault.jpg",
        width: 480,
        height: 360,
        format: "jpg",
      };

      mockFrameRepository.findOne.mockResolvedValue(thumbnail);

      const result = await service.getThumbnail(videoId, options);

      expect(mockFrameRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getThumbnail).not.toHaveBeenCalled();
      expect(result).toEqual(thumbnail);
    });

    it("should not save to DB when usingSaveDB is false", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: false };
      const thumbnail = {
        url: "https://i.ytimg.com/vi/test123/hqdefault.jpg",
        width: 480,
        height: 360,
        format: "jpg",
      };

      mockFrameRepository.findOne.mockResolvedValue(null);
      mockCollector.getThumbnail.mockResolvedValue(thumbnail);

      const result = await service.getThumbnail(videoId, options);

      expect(mockCollector.getThumbnail).toHaveBeenCalledWith(videoId);
      expect(mockFrameRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(thumbnail);
    });
  });

  describe("captureFrame", () => {
    it("should capture frame successfully", async () => {
      const videoId = "test123";
      const timestamp = 30; // 30초
      const options = { usingSaveDB: true };
      const frame = {
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
      };

      mockFrameRepository.findOne.mockResolvedValue(null);
      mockCollector.captureFrame.mockResolvedValue(frame);
      mockCollector.processImage.mockResolvedValue(frame);
      mockFrameRepository.save.mockResolvedValue(frame);

      const result = await service.captureFrame(videoId, timestamp, options);

      expect(mockFrameRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.captureFrame).toHaveBeenCalledWith(
        videoId,
        timestamp,
      );
      expect(mockCollector.processImage).toHaveBeenCalledWith(frame);
      expect(mockFrameRepository.save).toHaveBeenCalled();
      expect(result).toEqual(frame);
    });

    it("should handle invalid timestamp", async () => {
      const videoId = "test123";
      const timestamp = -10; // 음수 타임스탬프
      const options = { usingSaveDB: true };

      await expect(
        service.captureFrame(videoId, timestamp, options),
      ).rejects.toThrow("Invalid timestamp");
      expect(mockCollector.captureFrame).not.toHaveBeenCalled();
    });

    it("should return existing frame from DB when found", async () => {
      const videoId = "test123";
      const timestamp = 30;
      const options = { usingSaveDB: true };
      const frame = {
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
      };

      mockFrameRepository.findOne.mockResolvedValue(frame);

      const result = await service.captureFrame(videoId, timestamp, options);

      expect(mockFrameRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.captureFrame).not.toHaveBeenCalled();
      expect(result).toEqual(frame);
    });
  });

  describe("captureMultipleFrames", () => {
    it("should capture multiple frames successfully", async () => {
      const videoId = "test123";
      const timestamps = [0, 30, 60, 90];
      const options = { usingSaveDB: true };
      const frames = [
        { videoId: "test123", timestamp: 0, url: "/frames/test123_0.jpg" },
        { videoId: "test123", timestamp: 30, url: "/frames/test123_30.jpg" },
        { videoId: "test123", timestamp: 60, url: "/frames/test123_60.jpg" },
        { videoId: "test123", timestamp: 90, url: "/frames/test123_90.jpg" },
      ];

      mockCollector.captureMultipleFrames.mockResolvedValue(frames);
      mockFrameRepository.save.mockResolvedValue(frames);

      const result = await service.captureMultipleFrames(
        videoId,
        timestamps,
        options,
      );

      expect(mockCollector.captureMultipleFrames).toHaveBeenCalledWith(
        videoId,
        timestamps,
      );
      expect(mockFrameRepository.save).toHaveBeenCalled();
      expect(result).toEqual(frames);
    });

    it("should handle empty timestamps array", async () => {
      const videoId = "test123";
      const timestamps: number[] = [];
      const options = { usingSaveDB: true };

      const result = await service.captureMultipleFrames(
        videoId,
        timestamps,
        options,
      );

      expect(mockCollector.captureMultipleFrames).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it("should handle batch processing error", async () => {
      const videoId = "test123";
      const timestamps = [0, 30, 60];
      const options = { usingSaveDB: true };
      const error = new Error("Batch processing failed");

      mockCollector.captureMultipleFrames.mockRejectedValue(error);

      await expect(
        service.captureMultipleFrames(videoId, timestamps, options),
      ).rejects.toThrow("Batch processing failed");
    });
  });

  describe("captureFramesAtIntervals", () => {
    it("should capture frames at regular intervals", async () => {
      const videoId = "test123";
      const interval = 30; // 30초마다
      const count = 5;
      const options = { usingSaveDB: true };
      const frames = [
        { videoId: "test123", timestamp: 0, url: "/frames/test123_0.jpg" },
        { videoId: "test123", timestamp: 30, url: "/frames/test123_30.jpg" },
        { videoId: "test123", timestamp: 60, url: "/frames/test123_60.jpg" },
        { videoId: "test123", timestamp: 90, url: "/frames/test123_90.jpg" },
        { videoId: "test123", timestamp: 120, url: "/frames/test123_120.jpg" },
      ];

      mockCollector.captureMultipleFrames.mockResolvedValue(frames);
      mockFrameRepository.save.mockResolvedValue(frames);

      const result = await service.captureFramesAtIntervals(
        videoId,
        interval,
        count,
        options,
      );

      const expectedTimestamps = [0, 30, 60, 90, 120];
      expect(mockCollector.captureMultipleFrames).toHaveBeenCalledWith(
        videoId,
        expectedTimestamps,
      );
      expect(result).toEqual(frames);
    });

    it("should handle invalid interval", async () => {
      const videoId = "test123";
      const interval = 0; // 0초 간격
      const count = 5;
      const options = { usingSaveDB: true };

      await expect(
        service.captureFramesAtIntervals(videoId, interval, count, options),
      ).rejects.toThrow("Invalid interval");
    });

    it("should handle invalid count", async () => {
      const videoId = "test123";
      const interval = 30;
      const count = 0; // 0개
      const options = { usingSaveDB: true };

      await expect(
        service.captureFramesAtIntervals(videoId, interval, count, options),
      ).rejects.toThrow("Invalid count");
    });
  });

  describe("getFramesFromDB", () => {
    it("should get frames from DB successfully", async () => {
      const videoId = "test123";
      const frames = [
        { videoId: "test123", timestamp: 0, url: "/frames/test123_0.jpg" },
        { videoId: "test123", timestamp: 30, url: "/frames/test123_30.jpg" },
      ];

      mockFrameRepository.find.mockResolvedValue(frames);

      const result = await service.getFramesFromDB(videoId);

      expect(mockFrameRepository.find).toHaveBeenCalledWith({
        where: { videoId },
        order: { timestamp: "ASC" },
      });
      expect(result).toEqual(frames);
    });

    it("should return empty array when no frames found", async () => {
      const videoId = "test123";

      mockFrameRepository.find.mockResolvedValue([]);

      const result = await service.getFramesFromDB(videoId);

      expect(mockFrameRepository.find).toHaveBeenCalledWith({
        where: { videoId },
        order: { timestamp: "ASC" },
      });
      expect(result).toEqual([]);
    });
  });

  describe("saveFrame", () => {
    it("should save frame successfully", async () => {
      const videoId = "test123";
      const frame = {
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
      };

      const savedFrame = {
        id: 1,
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
        createdAt: new Date(),
      };

      mockFrameRepository.create.mockReturnValue(savedFrame);
      mockFrameRepository.save.mockResolvedValue(savedFrame);

      const result = await service.saveFrame(videoId, frame);

      expect(mockFrameRepository.create).toHaveBeenCalledWith({
        videoId,
        ...frame,
      });
      expect(mockFrameRepository.save).toHaveBeenCalledWith(savedFrame);
      expect(result).toEqual(savedFrame);
    });
  });

  describe("processImage", () => {
    it("should process image successfully", async () => {
      const rawFrame = {
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
      };

      const processedFrame = {
        videoId: "test123",
        timestamp: 30,
        url: "/frames/test123_30.jpg",
        width: 1920,
        height: 1080,
        format: "jpg",
        fileSize: 1024000,
        quality: "high",
      };

      mockCollector.processImage.mockResolvedValue(processedFrame);

      const result = await service.processImage(rawFrame);

      expect(mockCollector.processImage).toHaveBeenCalledWith(rawFrame);
      expect(result).toEqual(processedFrame);
    });
  });

  describe("error handling", () => {
    it("should handle thumbnail download error", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: true };
      const error = new Error("Failed to download thumbnail");

      mockFrameRepository.findOne.mockResolvedValue(null);
      mockCollector.getThumbnail.mockRejectedValue(error);

      await expect(service.getThumbnail(videoId, options)).rejects.toThrow(
        "Failed to download thumbnail",
      );
    });

    it("should handle frame capture error", async () => {
      const videoId = "test123";
      const timestamp = 30;
      const options = { usingSaveDB: true };
      const error = new Error("Failed to capture frame");

      mockFrameRepository.findOne.mockResolvedValue(null);
      mockCollector.captureFrame.mockRejectedValue(error);

      await expect(
        service.captureFrame(videoId, timestamp, options),
      ).rejects.toThrow("Failed to capture frame");
    });

    it("should handle database save error", async () => {
      const videoId = "test123";
      const frame = {
        timestamp: 30,
        url: "/frames/test123_30.jpg",
      };
      const error = new Error("Database connection failed");

      mockFrameRepository.create.mockReturnValue({});
      mockFrameRepository.save.mockRejectedValue(error);

      await expect(service.saveFrame(videoId, frame)).rejects.toThrow(
        "Database connection failed",
      );
    });
  });
});
