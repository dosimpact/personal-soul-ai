import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import * as request from "supertest";
import { TypeOrmModule } from "@nestjs/typeorm";
import { YoutubeCollectorV2Module } from "../../../src/youtube-collector-v2/youtube-collector-v2.module";
import {
  SeedDataYoutubeChannelV2,
  RawYoutubeVideoV2,
  RawDataYoutubeVideoScriptV2,
  YoutubeFrameCaptureV2,
} from "../../../src/youtube-collector-v2/entities";

describe("YouTube Collector V2 - E2E Workflow", () => {
  let app: INestApplication;
  let module: TestingModule;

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
          synchronize: true,
          logging: false,
        }),
        YoutubeCollectorV2Module,
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await module.close();
  });

  beforeEach(async () => {
    // 테스트 데이터 정리
    const frameRepository = module.get("YoutubeFrameCaptureV2Repository");
    const scriptRepository = module.get(
      "RawDataYoutubeVideoScriptV2Repository",
    );
    const videoRepository = module.get("RawYoutubeVideoV2Repository");
    const channelRepository = module.get("SeedDataYoutubeChannelV2Repository");

    await frameRepository.clear();
    await scriptRepository.clear();
    await videoRepository.clear();
    await channelRepository.clear();
  });

  describe("Complete Workflow - Channel to Frames", () => {
    it("should complete full workflow: channel → videos → scripts → frames", async () => {
      const testChannelUrl = "https://www.youtube.com/channel/UC123456789";
      const testVideoUrl = "https://www.youtube.com/watch?v=test123";

      // 1. 채널 정보 수집
      const channelResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl: testChannelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);

      expect(channelResponse.body).toBeDefined();
      expect(channelResponse.body.channelId).toBe("UC123456789");
      expect(channelResponse.body.title).toBeDefined();

      const channelId = channelResponse.body.channelId;

      // 2. 채널의 비디오 목록 수집
      const videosResponse = await request(app.getHttpServer())
        .get(`/youtube-collector-v2/api/channel/${channelId}/videos`)
        .query({ maxResults: 10, usingSaveDB: true })
        .expect(200);

      expect(videosResponse.body).toBeDefined();
      expect(Array.isArray(videosResponse.body)).toBe(true);

      // 3. 개별 비디오 정보 수집
      const videoResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/video")
        .send({
          videoUrl: testVideoUrl,
          options: { usingSaveDB: true },
        })
        .expect(201);

      expect(videoResponse.body).toBeDefined();
      expect(videoResponse.body.videoId).toBe("test123");
      expect(videoResponse.body.title).toBeDefined();

      const videoId = videoResponse.body.videoId;

      // 4. 비디오 스크립트 수집
      const scriptResponse = await request(app.getHttpServer())
        .post(`/youtube-collector-v2/script/${videoId}`)
        .send({
          language: "ko",
          options: { usingSaveDB: true },
        })
        .expect(201);

      expect(scriptResponse.body).toBeDefined();
      expect(scriptResponse.body.videoId).toBe(videoId);
      expect(scriptResponse.body.language).toBe("ko");
      expect(scriptResponse.body.segments).toBeDefined();

      // 5. 비디오 프레임 캡처
      const frameResponse = await request(app.getHttpServer())
        .post(`/youtube-collector-v2/frame/${videoId}`)
        .send({
          timestamp: 30,
          options: { usingSaveDB: true },
        })
        .expect(201);

      expect(frameResponse.body).toBeDefined();
      expect(frameResponse.body.videoId).toBe(videoId);
      expect(frameResponse.body.timestamp).toBe(30);
      expect(frameResponse.body.url).toBeDefined();

      // 6. 수집된 데이터 검증
      const collectedDataResponse = await request(app.getHttpServer())
        .get(`/youtube-collector-v2/api/channel/${channelId}/summary`)
        .expect(200);

      expect(collectedDataResponse.body).toBeDefined();
      expect(collectedDataResponse.body.channel).toBeDefined();
      expect(collectedDataResponse.body.videos).toBeDefined();
      expect(collectedDataResponse.body.scripts).toBeDefined();
      expect(collectedDataResponse.body.frames).toBeDefined();
    }, 30000); // 30초 타임아웃

    it("should handle workflow with DB-only mode", async () => {
      const testChannelUrl = "https://www.youtube.com/channel/UC123456789";

      // 1. 먼저 데이터를 수집하여 DB에 저장
      await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl: testChannelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);

      // 2. DB에서만 데이터 조회
      const dbOnlyResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl: testChannelUrl,
          options: { usingSaveDB: false, onlyFromDB: true },
        })
        .expect(200);

      expect(dbOnlyResponse.body).toBeDefined();
      expect(dbOnlyResponse.body.channelId).toBe("UC123456789");
    });

    it("should handle workflow with error recovery", async () => {
      const invalidChannelUrl = "https://www.youtube.com/channel/INVALID";

      // 1. 잘못된 채널 URL로 요청 (에러 발생)
      await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl: invalidChannelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(400);

      // 2. 유효한 채널 URL로 재시도
      const validChannelUrl = "https://www.youtube.com/channel/UC123456789";
      const channelResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl: validChannelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);

      expect(channelResponse.body).toBeDefined();
      expect(channelResponse.body.channelId).toBe("UC123456789");
    });
  });

  describe("Batch Processing Workflow", () => {
    it("should handle batch video processing", async () => {
      const channelId = "UC123456789";
      const videoIds = ["video1", "video2", "video3"];

      // 1. 배치로 비디오 정보 수집
      const batchVideoPromises = videoIds.map((videoId) =>
        request(app.getHttpServer())
          .post("/youtube-collector-v2/api/video")
          .send({
            videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
            options: { usingSaveDB: true },
          }),
      );

      const batchVideoResponses = await Promise.all(batchVideoPromises);

      for (const response of batchVideoResponses) {
        expect(response.status).toBe(201);
        expect(response.body.videoId).toBeDefined();
      }

      // 2. 배치로 스크립트 수집
      const batchScriptPromises = videoIds.map((videoId) =>
        request(app.getHttpServer())
          .post(`/youtube-collector-v2/script/${videoId}`)
          .send({
            language: "ko",
            options: { usingSaveDB: true },
          }),
      );

      const batchScriptResponses = await Promise.all(batchScriptPromises);

      for (const response of batchScriptResponses) {
        expect(response.status).toBe(201);
        expect(response.body.videoId).toBeDefined();
        expect(response.body.language).toBe("ko");
      }

      // 3. 배치로 프레임 캡처
      const batchFramePromises = videoIds.map((videoId) =>
        request(app.getHttpServer())
          .post(`/youtube-collector-v2/frame/${videoId}`)
          .send({
            timestamp: 30,
            options: { usingSaveDB: true },
          }),
      );

      const batchFrameResponses = await Promise.all(batchFramePromises);

      for (const response of batchFrameResponses) {
        expect(response.status).toBe(201);
        expect(response.body.videoId).toBeDefined();
        expect(response.body.timestamp).toBe(30);
      }
    }, 60000); // 60초 타임아웃

    it("should handle multiple frame capture intervals", async () => {
      const videoId = "test123";
      const timestamps = [0, 30, 60, 90, 120];

      // 1. 여러 타임스탬프에서 프레임 캡처
      const framePromises = timestamps.map((timestamp) =>
        request(app.getHttpServer())
          .post(`/youtube-collector-v2/frame/${videoId}`)
          .send({
            timestamp,
            options: { usingSaveDB: true },
          }),
      );

      const frameResponses = await Promise.all(framePromises);

      frameResponses.forEach((response, index) => {
        expect(response.status).toBe(201);
        expect(response.body.videoId).toBe(videoId);
        expect(response.body.timestamp).toBe(timestamps[index]);
      });

      // 2. 캡처된 모든 프레임 조회
      const allFramesResponse = await request(app.getHttpServer())
        .get(`/youtube-collector-v2/frame/${videoId}`)
        .expect(200);

      expect(allFramesResponse.body).toBeDefined();
      expect(Array.isArray(allFramesResponse.body)).toBe(true);
      expect(allFramesResponse.body).toHaveLength(timestamps.length);
    });
  });

  describe("Data Consistency Workflow", () => {
    it("should maintain data consistency across operations", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const videoUrl = "https://www.youtube.com/watch?v=test123";

      // 1. 채널 정보 수집
      const channelResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);

      const channelId = channelResponse.body.channelId;

      // 2. 비디오 정보 수집
      const videoResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/video")
        .send({
          videoUrl,
          options: { usingSaveDB: true },
        })
        .expect(201);

      const videoId = videoResponse.body.videoId;

      // 3. 데이터 일관성 검증
      const consistencyResponse = await request(app.getHttpServer())
        .get(`/youtube-collector-v2/api/consistency/${channelId}`)
        .expect(200);

      expect(consistencyResponse.body).toBeDefined();
      expect(consistencyResponse.body.isConsistent).toBe(true);
      expect(consistencyResponse.body.channelId).toBe(channelId);
      expect(consistencyResponse.body.videoCount).toBeGreaterThan(0);
    });

    it("should handle concurrent requests without data corruption", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";

      // 동시에 여러 요청 보내기
      const concurrentRequests = Array.from({ length: 5 }, () =>
        request(app.getHttpServer())
          .post("/youtube-collector-v2/api/channel")
          .send({
            channelUrl,
            options: { usingSaveDB: true, onlyFromDB: false },
          }),
      );

      const responses = await Promise.all(concurrentRequests);

      // 모든 요청이 성공해야 함
      responses.forEach((response) => {
        expect(response.status).toBe(201);
        expect(response.body.channelId).toBe("UC123456789");
      });

      // 중복 데이터가 생성되지 않았는지 확인
      const channelCountResponse = await request(app.getHttpServer())
        .get(`/youtube-collector-v2/api/channel/UC123456789/count`)
        .expect(200);

      expect(channelCountResponse.body.count).toBe(1);
    });
  });

  describe("Error Recovery Workflow", () => {
    it("should recover from API quota exceeded errors", async () => {
      const channelUrl = "https://www.youtube.com/channel/UC123456789";

      // 1. API 할당량 초과 시뮬레이션
      await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(429); // Too Many Requests

      // 2. 재시도 로직 확인
      const retryResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel/retry")
        .send({
          channelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);

      expect(retryResponse.body).toBeDefined();
      expect(retryResponse.body.channelId).toBe("UC123456789");
    });

    it("should handle network timeout errors gracefully", async () => {
      const videoUrl = "https://www.youtube.com/watch?v=timeout123";

      // 네트워크 타임아웃 시뮬레이션
      await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/video")
        .send({
          videoUrl,
          options: { usingSaveDB: true },
        })
        .expect(408); // Request Timeout

      // 타임아웃 후 재시도
      const retryResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/video/retry")
        .send({
          videoUrl,
          options: { usingSaveDB: true },
        })
        .expect(201);

      expect(retryResponse.body).toBeDefined();
      expect(retryResponse.body.videoId).toBe("timeout123");
    });
  });

  describe("Performance Workflow", () => {
    it("should complete workflow within acceptable time limits", async () => {
      const startTime = Date.now();
      const channelUrl = "https://www.youtube.com/channel/UC123456789";
      const videoUrl = "https://www.youtube.com/watch?v=perf123";

      // 1. 채널 정보 수집 (5초 이내)
      const channelStart = Date.now();
      const channelResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/channel")
        .send({
          channelUrl,
          options: { usingSaveDB: true, onlyFromDB: false },
        })
        .expect(201);
      const channelTime = Date.now() - channelStart;
      expect(channelTime).toBeLessThan(5000);

      // 2. 비디오 정보 수집 (3초 이내)
      const videoStart = Date.now();
      const videoResponse = await request(app.getHttpServer())
        .post("/youtube-collector-v2/api/video")
        .send({
          videoUrl,
          options: { usingSaveDB: true },
        })
        .expect(201);
      const videoTime = Date.now() - videoStart;
      expect(videoTime).toBeLessThan(3000);

      // 3. 스크립트 수집 (10초 이내)
      const scriptStart = Date.now();
      const scriptResponse = await request(app.getHttpServer())
        .post(`/youtube-collector-v2/script/${videoResponse.body.videoId}`)
        .send({
          language: "ko",
          options: { usingSaveDB: true },
        })
        .expect(201);
      const scriptTime = Date.now() - scriptStart;
      expect(scriptTime).toBeLessThan(10000);

      // 4. 프레임 캡처 (15초 이내)
      const frameStart = Date.now();
      const frameResponse = await request(app.getHttpServer())
        .post(`/youtube-collector-v2/frame/${videoResponse.body.videoId}`)
        .send({
          timestamp: 30,
          options: { usingSaveDB: true },
        })
        .expect(201);
      const frameTime = Date.now() - frameStart;
      expect(frameTime).toBeLessThan(15000);

      // 5. 전체 워크플로우 시간 (30초 이내)
      const totalTime = Date.now() - startTime;
      expect(totalTime).toBeLessThan(30000);
    }, 60000);
  });
});
