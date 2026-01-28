import { Test, TestingModule } from '@nestjs/testing';
import { QdrantBasicController } from './qdrant-basic.controller';

describe('QdrantBasicController', () => {
  let controller: QdrantBasicController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QdrantBasicController],
    }).compile();

    controller = module.get<QdrantBasicController>(QdrantBasicController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
