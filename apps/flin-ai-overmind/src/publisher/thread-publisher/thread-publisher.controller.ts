import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { CreateThreadDto } from "./dto/create-thread.dto";
import {
  ThreadPost,
  ThreadAuthConfig,
} from "./interfaces/thread-post.interface";
import { ThreadPublisherService } from "./thread-publisher.service";

@Controller("thread-publisher")
export class ThreadPublisherController {
  constructor(
    private readonly threadPublisherService: ThreadPublisherService,
  ) {}

  @Post("create-thread")
  async createThread(
    @Body() createThreadDto: CreateThreadDto,
  ): Promise<ThreadPost> {
    return this.threadPublisherService.createThread(createThreadDto);
  }

  @Get("get-thread/:threadId")
  async getThread(
    @Param("threadId") threadId: string,
    @Query("accessToken") accessToken: string,
  ): Promise<ThreadPost> {
    const authConfig: ThreadAuthConfig = { accessToken };
    return this.threadPublisherService.getThread(threadId, authConfig);
  }

  @Delete("delete-thread/:threadId")
  async deleteThread(
    @Param("threadId") threadId: string,
    @Query("accessToken") accessToken: string,
  ): Promise<{ message: string }> {
    const authConfig: ThreadAuthConfig = { accessToken };
    return this.threadPublisherService.deleteThread(threadId, authConfig);
  }

  @Get("get-user-threads")
  async getUserThreads(
    @Query("accessToken") accessToken: string,
    @Query("limit") limit?: string,
  ): Promise<ThreadPost[]> {
    const authConfig: ThreadAuthConfig = { accessToken };
    const limitNumber = limit ? Number.parseInt(limit, 10) : 10;
    return this.threadPublisherService.getUserThreads(authConfig, limitNumber);
  }
}
