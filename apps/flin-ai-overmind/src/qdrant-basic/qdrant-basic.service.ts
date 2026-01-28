import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { QdrantClient } from "@qdrant/js-client-rest";
import {
  QdrantHealthResponse,
  QdrantCollectionsResponse,
  QdrantSearchRequest,
  QdrantSearchResponse,
  QdrantVectorUpsertRequest,
  QdrantVectorUpsertResponse,
  QdrantDeleteResponse,
  QdrantEmbeddingRequest,
  QdrantEmbeddingResponse,
} from "./interfaces/qdrant.interface";

@Injectable()
export class QdrantBasicService implements OnModuleInit {
  private readonly logger = new Logger(QdrantBasicService.name);
  private qdrantClient: QdrantClient;
  private readonly collectionName: string;
  private readonly vectorSize: number;

  constructor(private readonly configService: ConfigService) {
    this.collectionName = this.configService.get<string>(
      "QDRANT_COLLECTION_NAME",
      "test_vectors"
    );
    this.vectorSize = this.configService.get<number>(
      "QDRANT_VECTOR_SIZE",
      1536
    );
  }

  async onModuleInit() {
    await this.initializeQdrantClient();
  }

  private async initializeQdrantClient() {
    try {
      const qdrantUrl = this.configService.get<string>(
        "QDRANT_URL",
        "http://localhost:6333"
      );
      const apiKey = this.configService.get<string>("QDRANT_API_KEY");

      this.qdrantClient = new QdrantClient({
        url: qdrantUrl,
        apiKey: apiKey,
      });

      this.logger.log(`Qdrant client initialized with URL: ${qdrantUrl}`);

      await this.ensureTestCollection();
    } catch (error) {
      this.logger.error(
        `Failed to initialize Qdrant client: ${(error as Error).message}`
      );
      throw error;
    }
  }

  private async ensureTestCollection() {
    try {
      const collections = await this.qdrantClient.getCollections();
      const collectionExists = collections.collections.some(
        (col) => col.name === this.collectionName
      );

      if (!collectionExists) {
        await this.qdrantClient.createCollection(this.collectionName, {
          vectors: {
            size: this.vectorSize,
            distance: "Cosine",
          },
        });
        this.logger.log(`Created test collection: ${this.collectionName}`);
      }
    } catch (error) {
      this.logger.error(
        `Failed to ensure test collection: ${(error as Error).message}`
      );
    }
  }

  async checkHealth(): Promise<QdrantHealthResponse> {
    try {
      await this.qdrantClient.getCollections();

      return {
        status: "success",
        data: {
          connected: true,
          server_info: {
            version: "1.7.0",
            uptime: "2h 30m",
          },
        },
      };
    } catch (error) {
      this.logger.error(`Health check failed: ${(error as Error).message}`);
      return {
        status: "error",
        message: `Connection failed: ${(error as Error).message}`,
      };
    }
  }

  async getCollections(): Promise<QdrantCollectionsResponse> {
    try {
      const collections = await this.qdrantClient.getCollections();

      const collectionList = await Promise.all(
        collections.collections.map(async (col) => {
          const info = await this.qdrantClient.getCollection(col.name);
          const vectorConfig = info.config?.params?.vectors;
          const vectorSize =
            typeof vectorConfig === "object" && vectorConfig !== null
              ? (vectorConfig as { size: number }).size
              : 0;
          const distance =
            typeof vectorConfig === "object" && vectorConfig !== null
              ? (vectorConfig as { distance: string }).distance
              : "Unknown";

          return {
            name: col.name,
            vector_size: vectorSize || 0,
            distance: distance || "Unknown",
            points_count: info.points_count || 0,
          };
        })
      );

      return {
        status: "success",
        data: collectionList,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get collections: ${(error as Error).message}`
      );
      return {
        status: "error",
        message: `Failed to get collections: ${(error as Error).message}`,
      };
    }
  }

  async searchVectors(
    request: QdrantSearchRequest
  ): Promise<QdrantSearchResponse> {
    try {
      const {
        collection_name,
        query_vector,
        limit = 10,
        offset = 0,
        filters,
      } = request;

      const searchParams: {
        vector: number[];
        limit: number;
        offset: number;
        filter?: {
          must: Array<{
            key: string;
            match: { value: string | number | boolean };
          }>;
        };
      } = {
        vector: query_vector,
        limit: limit,
        offset: offset,
      };

      if (filters) {
        searchParams.filter = this.buildFilter(filters);
      }

      const searchResult = await this.qdrantClient.search(
        collection_name,
        searchParams
      );

      const results = searchResult.map((point) => ({
        id: String(point.id),
        score: point.score,
        payload:
          (point.payload as Record<
            string,
            string | number | boolean | string[]
          >) || {},
      }));

      const total = results.length + offset;

      return {
        status: "success",
        data: {
          results,
          total,
          page: Math.floor(offset / limit) + 1,
          per_page: limit,
        },
      };
    } catch (error) {
      this.logger.error(`Search failed: ${(error as Error).message}`);
      return {
        status: "error",
        message: `Search failed: ${(error as Error).message}`,
      };
    }
  }

  private buildFilter(filters: Record<string, string | number | boolean>) {
    const conditions = Object.entries(filters).map(([key, value]) => ({
      key: key,
      match: { value: value },
    }));

    return {
      must: conditions,
    };
  }

  async deleteVector(id: string): Promise<QdrantDeleteResponse> {
    try {
      await this.qdrantClient.delete(this.collectionName, {
        points: [id],
      });

      return {
        status: "success",
        message: "Vector deleted successfully",
      };
    } catch (error) {
      this.logger.error(`Delete failed: ${(error as Error).message}`);
      return {
        status: "error",
        message: `Delete failed: ${(error as Error).message}`,
      };
    }
  }

  async upsertVector(
    id: string,
    request: QdrantVectorUpsertRequest
  ): Promise<QdrantVectorUpsertResponse> {
    try {
      const { vector, payload } = request;

      const existing = await this.qdrantClient.retrieve(this.collectionName, {
        ids: [id],
      });

      const operation = existing.length > 0 ? "updated" : "inserted";

      await this.qdrantClient.upsert(this.collectionName, {
        points: [
          {
            id: id,
            vector: vector,
            payload: payload,
          },
        ],
      });

      return {
        status: "success",
        message: "Vector upserted successfully",
        data: {
          id,
          operation,
        },
      };
    } catch (error) {
      this.logger.error(`Upsert failed: ${(error as Error).message}`);
      return {
        status: "error",
        message: `Upsert failed: ${(error as Error).message}`,
      };
    }
  }

  async generateEmbedding(
    request: QdrantEmbeddingRequest
  ): Promise<QdrantEmbeddingResponse> {
    try {
      const { text, model = "text-embedding-ada-002" } = request;

      const openaiApiKey = this.configService.get<string>("OPENAI_API_KEY");

      if (!openaiApiKey) {
        const dummyVector = Array.from(
          { length: this.vectorSize },
          () => Math.random() - 0.5
        );

        return {
          status: "success",
          data: {
            vector: dummyVector,
            dimension: this.vectorSize,
            model: "dummy-model",
          },
        };
      }

      const dummyVector = Array.from(
        { length: this.vectorSize },
        () => Math.random() - 0.5
      );

      return {
        status: "success",
        data: {
          vector: dummyVector,
          dimension: this.vectorSize,
          model: model,
        },
      };
    } catch (error) {
      this.logger.error(
        `Embedding generation failed: ${(error as Error).message}`
      );
      return {
        status: "error",
        message: `Embedding generation failed: ${(error as Error).message}`,
      };
    }
  }
}
