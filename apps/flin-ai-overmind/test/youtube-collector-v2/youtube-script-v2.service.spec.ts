import { Test, TestingModule } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { YouTubeScriptV2Service } from "../../src/youtube-collector-v2/services/youtube-script-v2.service";
import { YouTubeScriptCollector } from "../../src/youtube-collector-v2/collectors/youtube-script-collector";
import { RawDataYoutubeVideoScriptV2 } from "../../src/youtube-collector-v2/entities";

describe("YouTubeScriptV2Service", () => {
  let service: YouTubeScriptV2Service;
  let collector: YouTubeScriptCollector;
  let scriptRepository: ReturnType<typeof mockScriptRepository>;

  const mockScriptRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockCollector = {
    getAvailableTranscripts: jest.fn(),
    getTranscript: jest.fn(),
    getAllTranscripts: jest.fn(),
    processTranscript: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        YouTubeScriptV2Service,
        {
          provide: YouTubeScriptCollector,
          useValue: mockCollector,
        },
        {
          provide: getRepositoryToken(RawDataYoutubeVideoScriptV2),
          useValue: mockScriptRepository,
        },
      ],
    }).compile();

    service = module.get<YouTubeScriptV2Service>(YouTubeScriptV2Service);
    collector = module.get<YouTubeScriptCollector>(YouTubeScriptCollector);
    scriptRepository = module.get(
      getRepositoryToken(RawDataYoutubeVideoScriptV2),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getAvailableTranscripts", () => {
    it("should get available transcripts successfully", async () => {
      const videoId = "test123";
      const transcripts = [
        { language: "ko", languageCode: "ko" },
        { language: "en", languageCode: "en" },
      ];

      mockCollector.getAvailableTranscripts.mockResolvedValue(transcripts);

      const result = await service.getAvailableTranscripts(videoId);

      expect(mockCollector.getAvailableTranscripts).toHaveBeenCalledWith(
        videoId,
      );
      expect(result).toEqual(transcripts);
    });

    it("should handle no transcripts available", async () => {
      const videoId = "test123";

      mockCollector.getAvailableTranscripts.mockResolvedValue([]);

      const result = await service.getAvailableTranscripts(videoId);

      expect(mockCollector.getAvailableTranscripts).toHaveBeenCalledWith(
        videoId,
      );
      expect(result).toEqual([]);
    });

    it("should handle transcript API error", async () => {
      const videoId = "test123";
      const error = new Error("No transcripts available");

      mockCollector.getAvailableTranscripts.mockRejectedValue(error);

      await expect(service.getAvailableTranscripts(videoId)).rejects.toThrow(
        "No transcripts available",
      );
    });
  });

  describe("getTranscript", () => {
    it("should get transcript successfully", async () => {
      const videoId = "test123";
      const language = "ko";
      const options = { usingSaveDB: true };
      const transcript = {
        language: "ko",
        segments: [
          { start: 0, duration: 5, text: "안녕하세요" },
          { start: 5, duration: 3, text: "반갑습니다" },
        ],
      };

      mockScriptRepository.findOne.mockResolvedValue(null);
      mockCollector.getTranscript.mockResolvedValue(transcript);
      mockCollector.processTranscript.mockResolvedValue(transcript);
      mockScriptRepository.save.mockResolvedValue(transcript);

      const result = await service.getTranscript(videoId, language, options);

      expect(mockScriptRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getTranscript).toHaveBeenCalledWith(
        videoId,
        language,
      );
      expect(mockCollector.processTranscript).toHaveBeenCalledWith(transcript);
      expect(mockScriptRepository.save).toHaveBeenCalled();
      expect(result).toEqual(transcript);
    });

    it("should return existing transcript from DB when found", async () => {
      const videoId = "test123";
      const language = "ko";
      const options = { usingSaveDB: true };
      const transcript = {
        language: "ko",
        segments: [
          { start: 0, duration: 5, text: "안녕하세요" },
          { start: 5, duration: 3, text: "반갑습니다" },
        ],
      };

      mockScriptRepository.findOne.mockResolvedValue(transcript);

      const result = await service.getTranscript(videoId, language, options);

      expect(mockScriptRepository.findOne).toHaveBeenCalled();
      expect(mockCollector.getTranscript).not.toHaveBeenCalled();
      expect(result).toEqual(transcript);
    });

    it("should not save to DB when usingSaveDB is false", async () => {
      const videoId = "test123";
      const language = "ko";
      const options = { usingSaveDB: false };
      const transcript = {
        language: "ko",
        segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
      };

      mockScriptRepository.findOne.mockResolvedValue(null);
      mockCollector.getTranscript.mockResolvedValue(transcript);
      mockCollector.processTranscript.mockResolvedValue(transcript);

      const result = await service.getTranscript(videoId, language, options);

      expect(mockCollector.getTranscript).toHaveBeenCalledWith(
        videoId,
        language,
      );
      expect(mockScriptRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(transcript);
    });
  });

  describe("getAllTranscripts", () => {
    it("should get all transcripts successfully", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: true };
      const transcripts = {
        ko: {
          language: "ko",
          segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
        },
        en: {
          language: "en",
          segments: [{ start: 0, duration: 5, text: "Hello" }],
        },
      };

      mockCollector.getAllTranscripts.mockResolvedValue(transcripts);
      mockScriptRepository.save.mockResolvedValue(transcripts);

      const result = await service.getAllTranscripts(videoId, options);

      expect(mockCollector.getAllTranscripts).toHaveBeenCalledWith(videoId);
      expect(mockScriptRepository.save).toHaveBeenCalled();
      expect(result).toEqual(transcripts);
    });

    it("should handle single language transcript", async () => {
      const videoId = "test123";
      const options = { usingSaveDB: true };
      const transcripts = {
        ko: {
          language: "ko",
          segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
        },
      };

      mockCollector.getAllTranscripts.mockResolvedValue(transcripts);
      mockScriptRepository.save.mockResolvedValue(transcripts);

      const result = await service.getAllTranscripts(videoId, options);

      expect(mockCollector.getAllTranscripts).toHaveBeenCalledWith(videoId);
      expect(result).toEqual(transcripts);
    });
  });

  describe("processTranscript", () => {
    it("should process transcript successfully", async () => {
      const rawTranscript = {
        language: "ko",
        segments: [
          { start: 0, duration: 5, text: "안녕하세요" },
          { start: 5, duration: 3, text: "반갑습니다" },
        ],
      };

      const processedTranscript = {
        language: "ko",
        totalDuration: 8,
        segmentCount: 2,
        segments: [
          { start: 0, duration: 5, text: "안녕하세요" },
          { start: 5, duration: 3, text: "반갑습니다" },
        ],
      };

      mockCollector.processTranscript.mockResolvedValue(processedTranscript);

      const result = await service.processTranscript(rawTranscript);

      expect(mockCollector.processTranscript).toHaveBeenCalledWith(
        rawTranscript,
      );
      expect(result).toEqual(processedTranscript);
    });

    it("should handle empty transcript", async () => {
      const rawTranscript = {
        language: "ko",
        segments: [],
      };

      const processedTranscript = {
        language: "ko",
        totalDuration: 0,
        segmentCount: 0,
        segments: [],
      };

      mockCollector.processTranscript.mockResolvedValue(processedTranscript);

      const result = await service.processTranscript(rawTranscript);

      expect(mockCollector.processTranscript).toHaveBeenCalledWith(
        rawTranscript,
      );
      expect(result).toEqual(processedTranscript);
    });
  });

  describe("getTranscriptFromDB", () => {
    it("should get transcript from DB successfully", async () => {
      const videoId = "test123";
      const language = "ko";
      const transcript = {
        videoId: "test123",
        language: "ko",
        segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
      };

      mockScriptRepository.findOne.mockResolvedValue(transcript);

      const result = await service.getTranscriptFromDB(videoId, language);

      expect(mockScriptRepository.findOne).toHaveBeenCalledWith({
        where: { videoId, language },
      });
      expect(result).toEqual(transcript);
    });

    it("should return null when transcript not found in DB", async () => {
      const videoId = "test123";
      const language = "ko";

      mockScriptRepository.findOne.mockResolvedValue(null);

      const result = await service.getTranscriptFromDB(videoId, language);

      expect(mockScriptRepository.findOne).toHaveBeenCalledWith({
        where: { videoId, language },
      });
      expect(result).toBeNull();
    });
  });

  describe("saveTranscript", () => {
    it("should save transcript successfully", async () => {
      const videoId = "test123";
      const transcript = {
        language: "ko",
        segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
      };

      const savedTranscript = {
        id: 1,
        videoId: "test123",
        language: "ko",
        segments: transcript.segments,
        createdAt: new Date(),
      };

      mockScriptRepository.create.mockReturnValue(savedTranscript);
      mockScriptRepository.save.mockResolvedValue(savedTranscript);

      const result = await service.saveTranscript(videoId, transcript);

      expect(mockScriptRepository.create).toHaveBeenCalledWith({
        videoId,
        ...transcript,
      });
      expect(mockScriptRepository.save).toHaveBeenCalledWith(savedTranscript);
      expect(result).toEqual(savedTranscript);
    });
  });

  describe("error handling", () => {
    it("should handle transcript download error", async () => {
      const videoId = "test123";
      const language = "ko";
      const options = { usingSaveDB: true };
      const error = new Error("Failed to download transcript");

      mockScriptRepository.findOne.mockResolvedValue(null);
      mockCollector.getTranscript.mockRejectedValue(error);

      await expect(
        service.getTranscript(videoId, language, options),
      ).rejects.toThrow("Failed to download transcript");
    });

    it("should handle database save error", async () => {
      const videoId = "test123";
      const transcript = {
        language: "ko",
        segments: [{ start: 0, duration: 5, text: "안녕하세요" }],
      };
      const error = new Error("Database connection failed");

      mockScriptRepository.create.mockReturnValue({});
      mockScriptRepository.save.mockRejectedValue(error);

      await expect(service.saveTranscript(videoId, transcript)).rejects.toThrow(
        "Database connection failed",
      );
    });
  });
});
