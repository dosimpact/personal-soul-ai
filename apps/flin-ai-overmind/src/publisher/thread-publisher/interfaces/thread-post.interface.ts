export interface ThreadPost {
  id: string;
  text: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  replyCount: number;
  likeCount: number;
  repostCount: number;
  quoteCount: number;
  mediaUrls?: string[];
  replyTo?: string;
  quotedThreadId?: string;
  isQuote: boolean;
  isRepost: boolean;
}

export interface ThreadApiResponse {
  success: boolean;
  data?: ThreadPost | ThreadPost[];
  error?: string;
  message?: string;
}

export interface ThreadAuthConfig {
  accessToken: string;
}

export interface ThreadApiRequestData {
  message: string;
  access_token: string;
  media_urls?: string[];
  reply_to?: string;
  quoted_thread_id?: string;
}

export interface ThreadApiQueryParams {
  access_token: string;
  limit?: string;
}
