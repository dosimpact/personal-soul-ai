import { Test, TestingModule } from '@nestjs/testing';
import { QdrantBasicService } from './qdrant-basic.service';

describe('QdrantBasicService', () => {
  let service: QdrantBasicService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QdrantBasicService],
    }).compile();

    service = module.get<QdrantBasicService>(QdrantBasicService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
