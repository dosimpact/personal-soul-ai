import { BadRequestException, Injectable } from "@nestjs/common";
import { CreatePostDto } from "./dto/create-post.dto";
import {
  GhostPost,
  GhostPostCreateRequest,
  GhostPostResponse,
} from "./interfaces/ghost-post.interface";
import { markdownToGhostHtml } from "./utils/markdown-to-ghost";

@Injectable()
export class GhostPublisherService {
  async getPosts({
    ghostApiKey,
    ghostUrl,
  }: { ghostApiKey: string; ghostUrl: string }): Promise<GhostPost[]> {
    try {
      const response = await fetch(
        `${ghostUrl}/ghost/api/content/posts/?key=${ghostApiKey}&include=tags,authors`,
      );

      if (!response.ok) {
        throw new Error(
          `Ghost API 요청 실패: ${response.status} ${response.statusText}`,
        );
      }

      const data: GhostPostResponse = await response.json();
      return data.posts;
    } catch (error) {
      throw new BadRequestException(
        `Ghost 포스트 조회 실패: ${(error as Error).message}`,
      );
    }
  }

  async createPost(createPostDto: CreatePostDto): Promise<GhostPost> {
    try {
      // 마크다운을 HTML로 변환
      const html = markdownToGhostHtml(createPostDto.content);

      // Ghost API 요청 데이터 준비
      const postData: GhostPostCreateRequest = {
        posts: [
          {
            title: createPostDto.title,
            html: html,
            status: createPostDto.status || "draft",
            tags: createPostDto.tags,
            feature_image: createPostDto.featureImage,
            custom_excerpt: createPostDto.customExcerpt,
            meta_title: createPostDto.metaTitle,
            meta_description: createPostDto.metaDescription,
          },
        ],
      };

      // Ghost Admin API로 포스트 생성
      const response = await fetch(
        `${createPostDto.ghostUrl}/ghost/api/admin/posts/?source=html`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Ghost ${createPostDto.ghostApiKey}`,
          },
          body: JSON.stringify(postData),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ghost API 요청 실패: ${response.status} ${response.statusText} - ${errorText}`,
        );
      }

      const data: GhostPostResponse = await response.json();

      if (!data.posts || data.posts.length === 0) {
        throw new Error("포스트 생성에 실패했습니다.");
      }

      return data.posts[0];
    } catch (error) {
      throw new BadRequestException(
        `Ghost 포스트 생성 실패: ${(error as Error).message}`,
      );
    }
  }

  async updatePost(
    postId: string,
    createPostDto: CreatePostDto,
  ): Promise<GhostPost> {
    try {
      // 마크다운을 HTML로 변환
      const html = markdownToGhostHtml(createPostDto.content);

      // Ghost API 요청 데이터 준비
      const postData: GhostPostCreateRequest = {
        posts: [
          {
            title: createPostDto.title,
            html: html,
            status: createPostDto.status || "draft",
            tags: createPostDto.tags,
            feature_image: createPostDto.featureImage,
            custom_excerpt: createPostDto.customExcerpt,
            meta_title: createPostDto.metaTitle,
            meta_description: createPostDto.metaDescription,
          },
        ],
      };

      // Ghost Admin API로 포스트 업데이트
      const response = await fetch(
        `${createPostDto.ghostUrl}/ghost/api/admin/posts/${postId}/?source=html`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Ghost ${createPostDto.ghostApiKey}`,
          },
          body: JSON.stringify(postData),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ghost API 요청 실패: ${response.status} ${response.statusText} - ${errorText}`,
        );
      }

      const data: GhostPostResponse = await response.json();

      if (!data.posts || data.posts.length === 0) {
        throw new Error("포스트 업데이트에 실패했습니다.");
      }

      return data.posts[0];
    } catch (error) {
      throw new BadRequestException(
        `Ghost 포스트 업데이트 실패: ${(error as Error).message}`,
      );
    }
  }

  async deletePost(
    postId: string,
    { ghostApiKey, ghostUrl }: { ghostApiKey: string; ghostUrl: string },
  ): Promise<void> {
    try {
      const response = await fetch(
        `${ghostUrl}/ghost/api/admin/posts/${postId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Ghost ${ghostApiKey}`,
          },
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Ghost API 요청 실패: ${response.status} ${response.statusText} - ${errorText}`,
        );
      }
    } catch (error) {
      throw new BadRequestException(
        `Ghost 포스트 삭제 실패: ${(error as Error).message}`,
      );
    }
  }
}
