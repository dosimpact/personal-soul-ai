import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { CreatePostDto } from "./dto/create-post.dto";
import { GhostPost } from "./interfaces/ghost-post.interface";
import { GhostPublisherService } from "./ghost-publisher.service";

@Controller("ghost-publisher")
export class GhostPublisherController {
  constructor(private readonly ghostPublisherService: GhostPublisherService) {}

  @Get("get-posts")
  async getPosts(
    @Query("ghostApiKey") ghostApiKey: string,
    @Query("ghostUrl") ghostUrl: string,
  ): Promise<GhostPost[]> {
    return this.ghostPublisherService.getPosts({ ghostApiKey, ghostUrl });
  }

  @Post("create-post")
  async createPost(@Body() createPostDto: CreatePostDto): Promise<GhostPost> {
    return this.ghostPublisherService.createPost(createPostDto);
  }

  @Put("update-post/:postId")
  async updatePost(
    @Param("postId") postId: string,
    @Body() createPostDto: CreatePostDto,
  ): Promise<GhostPost> {
    return this.ghostPublisherService.updatePost(postId, createPostDto);
  }

  @Delete("delete-post/:postId")
  async deletePost(
    @Param("postId") postId: string,
    @Query("ghostApiKey") ghostApiKey: string,
    @Query("ghostUrl") ghostUrl: string,
  ): Promise<{ message: string }> {
    await this.ghostPublisherService.deletePost(postId, {
      ghostApiKey,
      ghostUrl,
    });
    return { message: "포스트가 성공적으로 삭제되었습니다." };
  }
}
