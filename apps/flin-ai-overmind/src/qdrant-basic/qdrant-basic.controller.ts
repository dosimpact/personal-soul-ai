import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
} from "@nestjs/common";
import { QdrantBasicService } from "./qdrant-basic.service";
import {
  QdrantSearchDto,
  QdrantVectorUpsertDto,
  QdrantEmbeddingDto,
} from "./dto/qdrant.dto";

@Controller("api/qdrant")
export class QdrantBasicController {
  constructor(private readonly qdrantBasicService: QdrantBasicService) {}

  @Get("health")
  async checkHealth() {
    return await this.qdrantBasicService.checkHealth();
  }

  @Get("collections")
  async getCollections() {
    return await this.qdrantBasicService.getCollections();
  }

  @Post("search")
  async searchVectors(@Body() searchDto: QdrantSearchDto) {
    return await this.qdrantBasicService.searchVectors(searchDto);
  }

  @Delete(":id")
  async deleteVector(@Param("id") id: string) {
    return await this.qdrantBasicService.deleteVector(id);
  }

  @Put(":id")
  async upsertVector(
    @Param("id") id: string,
    @Body() upsertDto: QdrantVectorUpsertDto
  ) {
    return await this.qdrantBasicService.upsertVector(id, upsertDto);
  }

  @Post("embedding")
  async generateEmbedding(@Body() embeddingDto: QdrantEmbeddingDto) {
    return await this.qdrantBasicService.generateEmbedding(embeddingDto);
  }
}
