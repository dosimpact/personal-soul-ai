"use server";

import "server-only";
import { ZodError } from "zod";
import { AxiosError } from "axios";
import type { BaseResponse } from "./types";
import { flinOvermindClient } from "@/lib/flin-overmind/endpoint";

// 타입 정의
export type SummaryAction =
  | "summary3line"
  | "summaryArticle"
  | "summaryQnA"
  | "summaryVideoTagRoles"
  | "summaryVideoTagCategories";

export interface SummaryData {
  id?: number;
  video_id: string;
  title: string;
  url: string;
  description: string;
  channel_url: string;
  upload_date: string;
  duration: number;
  view_count: number;
  prompt_type: string;
  language_code: string;
  summary: string;
  prompt_version: string;
  model: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSummaryDataRequest {
  video_id: string;
  title: string;
  url: string;
  description: string;
  channel_url: string;
  upload_date: string;
  duration: number;
  view_count: number;
  prompt_type: string;
  language_code: string;
  summary: string;
  prompt_version: string;
  model: string;
}

export interface UnifiedSummaryRequest {
  video_id: string;
  action: SummaryAction[];
  promptVersionCode: string;
  usingPromptManagement: boolean;
  model: string;
}

export interface SummaryDataFilterRequest {
  videoIds: string[];
  promptTypes: string[];
}

/**
 * 비디오 ID로 요약 데이터를 조회합니다.
 * @param videoId 비디오 ID
 * @param promptType 선택적 프롬프트 타입 필터 (예: "summaryOneline")
 */
export async function getSummaryDataByVideoId(
  videoId: string,
  promptType?: string
): Promise<BaseResponse<SummaryData[]>> {
  try {
    if (!videoId || videoId.trim() === "") {
      return {
        success: false,
        message: "비디오 ID는 필수입니다.",
      };
    }

    const params = new URLSearchParams();
    if (promptType) {
      params.append("prompt_type", promptType);
    }

    const url = `/api/v2/summary-data/video/${videoId}${
      params.toString() ? `?${params.toString()}` : ""
    }`;

    const response = await flinOvermindClient.get(url);

    return response.data;
  } catch (error: unknown) {
    console.error("비디오 요약 데이터 조회 실패:", error);

    if (error instanceof AxiosError) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "비디오 요약 데이터 조회에 실패했습니다.",
      };
    }

    return {
      success: false,
      message: "비디오 요약 데이터 조회에 실패했습니다.",
    };
  }
}

/**
 * 새로운 요약 데이터를 생성합니다.
 */
export async function createSummaryData(
  data: CreateSummaryDataRequest
): Promise<BaseResponse<SummaryData>> {
  try {
    // Zod 스키마로 검증

    const response = await flinOvermindClient.post(
      "/api/v2/summary-data",
      data
    );

    return response.data;
  } catch (error: unknown) {
    console.error("요약 데이터 생성 실패:", error);

    if (error instanceof ZodError) {
      return {
        success: false,
        message: `입력 데이터 검증 실패: ${error.errors.map((e) => e.message).join(", ")}`,
      };
    }

    if (error instanceof AxiosError) {
      return {
        success: false,
        message:
          error.response?.data?.message || "요약 데이터 생성에 실패했습니다.",
      };
    }

    return {
      success: false,
      message: "요약 데이터 생성에 실패했습니다.",
    };
  }
}

/**
 * 비디오 ID 목록과 프롬프트 타입으로 요약 데이터 목록을 필터링하여 조회합니다.
 * @param filter 필터 조건 (videoIds, promptTypes)
 */
export async function getSummaryDataListByFilter(
  filter: SummaryDataFilterRequest
): Promise<BaseResponse<SummaryData[]>> {
  try {
    if (!filter.videoIds || filter.videoIds.length === 0) {
      return {
        success: false,
        message: "비디오 ID 목록은 필수입니다.",
      };
    }

    if (!filter.promptTypes || filter.promptTypes.length === 0) {
      return {
        success: false,
        message: "프롬프트 타입 목록은 필수입니다.",
      };
    }

    const response = await flinOvermindClient.post(
      "/api/v2/summary-data/video/search",
      filter
    );

    return response.data;
  } catch (error: unknown) {
    console.error("요약 데이터 목록 조회 실패:", error);

    if (error instanceof AxiosError) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "요약 데이터 목록 조회에 실패했습니다.",
      };
    }

    return {
      success: false,
      message: "요약 데이터 목록 조회에 실패했습니다.",
    };
  }
}
