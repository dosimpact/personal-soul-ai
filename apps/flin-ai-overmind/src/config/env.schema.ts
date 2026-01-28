import { z } from "zod";

export const envSchema = z.object({
  // Environment
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("4000"),

  // Database Configuration
  RAW_DB_HOST: z.string().default("localhost"),
  RAW_DB_PORT: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("5432"),
  RAW_DB_USERNAME: z.string().default("postgres"),
  RAW_DB_PASSWORD: z.string().default(""),
  RAW_DB_DATABASE: z.string().default("youtube_script_downloader"),

  // OpenAI Configuration (optional)
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-3.5-turbo"),
  OPENAI_MAX_TOKENS: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("2000"),

  // YouTube API Configuration (optional)
  YOUTUBE_API_KEY: z.string().optional(),

  // Qdrant Configuration
  QDRANT_URL: z.string().default("http://localhost:6333"),
  QDRANT_API_KEY: z.string().optional(),
  QDRANT_COLLECTION_NAME: z.string().default("test_vectors"),
  QDRANT_VECTOR_SIZE: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("1536"),

  // Content Recommendation Configuration
  CONTENT_RECO_COLLECTION_NAME: z
    .string()
    .default("youtube_content_embeddings"),
  CONTENT_CHUNK_SIZE: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("500"),
  CONTENT_CHUNK_OVERLAP: z
    .string()
    .transform((val) => Number.parseInt(val, 10))
    .default("50"),
  CONTENT_SIMILARITY_THRESHOLD: z
    .string()
    .transform((val) => Number.parseFloat(val))
    .default("0.7"),

  // Flin Auth Configuration
  FLIN_SECRET_KEY: z.string().min(32),
});

export type EnvConfig = z.infer<typeof envSchema>;
