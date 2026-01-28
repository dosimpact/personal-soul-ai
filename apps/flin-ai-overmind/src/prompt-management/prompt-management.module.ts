import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PromptManagementController } from "./controllers/prompt-management.controller";
import { PromptManagementService } from "./services/prompt-management.service";
import { PromptManagement } from "./entities/prompt-management.entity";

@Module({
  imports: [TypeOrmModule.forFeature([PromptManagement])],
  controllers: [PromptManagementController],
  providers: [PromptManagementService],
  exports: [PromptManagementService],
})
export class PromptManagementModule {}
