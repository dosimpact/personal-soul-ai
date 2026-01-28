export interface QdrantHealthResponse {
  status: "success" | "error";
  data?: {
    connected: boolean;
    server_info?: {
      version: string;
      uptime: string;
    };
  };
  message?: string;
}

export interface QdrantCollection {
  name: string;
  vector_size: number;
  distance: string;
  points_count: number;
}

export interface QdrantCollectionsResponse {
  status: "success" | "error";
  data?: QdrantCollection[];
  message?: string;
}

export interface QdrantSearchRequest {
  collection_name: string;
  query_vector: number[];
  limit?: number;
  offset?: number;
  filters?: Record<string, string | number | boolean>;
}

export interface QdrantSearchResult {
  id: string;
  score: number;
  payload: Record<string, string | number | boolean | string[]>;
}

export interface QdrantSearchResponse {
  status: "success" | "error";
  data?: {
    results: QdrantSearchResult[];
    total: number;
    page: number;
    per_page: number;
  };
  message?: string;
}

export interface QdrantVectorUpsertRequest {
  vector: number[];
  payload: Record<string, string | number | boolean | string[]>;
}

export interface QdrantVectorUpsertResponse {
  status: "success" | "error";
  message: string;
  data?: {
    id: string;
    operation: "inserted" | "updated";
  };
}

export interface QdrantDeleteResponse {
  status: "success" | "error";
  message: string;
}

export interface QdrantEmbeddingRequest {
  text: string;
  model?: string;
}

export interface QdrantEmbeddingResponse {
  status: "success" | "error";
  data?: {
    vector: number[];
    dimension: number;
    model: string;
  };
  message?: string;
}
