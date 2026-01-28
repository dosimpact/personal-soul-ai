import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { CreateThreadDto } from "./dto/create-thread.dto";
import {
  ThreadPost,
  ThreadApiResponse,
  ThreadAuthConfig,
} from "./interfaces/thread-post.interface";

@Injectable()
export class ThreadPublisherService {
  private readonly baseUrl = "https://graph.instagram.com/v12.0";

  /**
   * 스레드 포스트를 생성합니다.
   */
  async createThread(createThreadDto: CreateThreadDto): Promise<ThreadPost> {
    try {
      const { accessToken, text, mediaUrls, replyTo, isQuote, quotedThreadId } =
        createThreadDto;

      // 스레드 API 요청 데이터 구성
      const postData: Record<string, unknown> = {
        message: text,
        access_token: accessToken,
      };

      // 미디어가 있는 경우 추가
      if (mediaUrls && mediaUrls.length > 0) {
        postData.media_urls = mediaUrls;
      }

      // 답글이나 인용인 경우 추가 정보 설정
      if (replyTo) {
        postData.reply_to = replyTo;
      }

      if (isQuote && quotedThreadId) {
        postData.quoted_thread_id = quotedThreadId;
      }

      // 실제 API 호출 (여기서는 예시로 구현)
      const response = await this.makeThreadApiCall(
        "/me/media",
        "POST",
        postData,
      );

      if (!response.success || !response.data) {
        throw new HttpException(
          response.error || "스레드 포스트 생성에 실패했습니다.",
          HttpStatus.BAD_REQUEST,
        );
      }

      // 단일 ThreadPost인지 확인
      if (Array.isArray(response.data)) {
        throw new HttpException(
          "예상치 못한 응답 형식입니다.",
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return response.data as ThreadPost;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        "스레드 포스트 생성 중 오류가 발생했습니다.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 스레드 포스트를 조회합니다.
   */
  async getThread(
    threadId: string,
    authConfig: ThreadAuthConfig,
  ): Promise<ThreadPost> {
    try {
      const response = await this.makeThreadApiCall(`/${threadId}`, "GET", {
        access_token: authConfig.accessToken,
      });

      if (!response.success || !response.data) {
        throw new HttpException(
          response.error || "스레드 포스트 조회에 실패했습니다.",
          HttpStatus.NOT_FOUND,
        );
      }

      // 단일 ThreadPost인지 확인
      if (Array.isArray(response.data)) {
        throw new HttpException(
          "예상치 못한 응답 형식입니다.",
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return response.data as ThreadPost;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        "스레드 포스트 조회 중 오류가 발생했습니다.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 스레드 포스트를 삭제합니다.
   */
  async deleteThread(
    threadId: string,
    authConfig: ThreadAuthConfig,
  ): Promise<{ message: string }> {
    try {
      const response = await this.makeThreadApiCall(`/${threadId}`, "DELETE", {
        access_token: authConfig.accessToken,
      });

      if (!response.success) {
        throw new HttpException(
          response.error || "스레드 포스트 삭제에 실패했습니다.",
          HttpStatus.BAD_REQUEST,
        );
      }

      return { message: "스레드 포스트가 성공적으로 삭제되었습니다." };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        "스레드 포스트 삭제 중 오류가 발생했습니다.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 사용자의 스레드 포스트 목록을 조회합니다.
   */
  async getUserThreads(
    authConfig: ThreadAuthConfig,
    limit = 10,
  ): Promise<ThreadPost[]> {
    try {
      const response = await this.makeThreadApiCall("/me/media", "GET", {
        access_token: authConfig.accessToken,
        limit: limit.toString(),
      });

      if (!response.success) {
        throw new HttpException(
          response.error || "사용자 스레드 목록 조회에 실패했습니다.",
          HttpStatus.BAD_REQUEST,
        );
      }

      return Array.isArray(response.data)
        ? (response.data as ThreadPost[])
        : [];
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        "사용자 스레드 목록 조회 중 오류가 발생했습니다.",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 스레드 API 호출을 수행하는 헬퍼 메서드
   */
  private async makeThreadApiCall(
    endpoint: string,
    method: string,
    data: Record<string, unknown>,
  ): Promise<ThreadApiResponse> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const options: RequestInit = {
        method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      if (method === "POST" || method === "PUT") {
        options.body = JSON.stringify(data);
      } else if (method === "GET" || method === "DELETE") {
        const params = new URLSearchParams();
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
        const fullUrl = `${url}?${params.toString()}`;

        const response = await fetch(fullUrl, options);
        const result = await response.json();

        return {
          success: response.ok,
          data: response.ok ? result : undefined,
          error: !response.ok
            ? ((
                (result as Record<string, unknown>).error as Record<
                  string,
                  unknown
                >
              )?.message as string) || "API 호출 실패"
            : undefined,
        };
      }

      const response = await fetch(url, options);
      const result = await response.json();

      return {
        success: response.ok,
        data: response.ok ? result : undefined,
        error: !response.ok
          ? ((
              (result as Record<string, unknown>).error as Record<
                string,
                unknown
              >
            )?.message as string) || "API 호출 실패"
          : undefined,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "알 수 없는 오류가 발생했습니다.",
      };
    }
  }
}
