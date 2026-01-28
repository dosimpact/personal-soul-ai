import {
  IsString,
  IsArray,
  IsNumber,
  IsOptional,
  IsObject,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

export class QdrantSearchDto {
  @IsString()
  collection_name: string;

  @IsArray()
  @IsNumber({}, { each: true })
  query_vector: number[];

  @IsOptional()
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsNumber()
  offset?: number;

  @IsOptional()
  @IsObject()
  filters?: Record<string, string | number | boolean>;
}

export class QdrantVectorUpsertDto {
  @IsArray()
  @IsNumber({}, { each: true })
  vector: number[];

  @IsObject()
  payload: Record<string, string | number | boolean | string[]>;
}

export class QdrantEmbeddingDto {
  @IsString()
  text: string;

  @IsOptional()
  @IsString()
  model?: string;
}
