import { getSummaryDataByVideoId } from "@/actions/flin-overmind";
import { create400Error, create500Error } from "@/lib/error-utils";
import { logger } from "@/lib/logger/server-side";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let body: { videoId: string };
  try {
    body = await request.json();

    logger.info("요청 파라미터 파싱 성공", { body });
  } catch (error) {
    logger.error("요청 JSON 파싱 실패", {
      errorCode: "INVALID_JSON_REQUEST_BODY",
      error,
    });

    return create400Error(
      "INVALID_JSON_REQUEST_BODY",
      "Invalid JSON in request body"
    );
  }

  try {
    const summaryResponse = await getSummaryDataByVideoId(body.videoId);

    return NextResponse.json(summaryResponse);
  } catch (error) {
    logger.error("요약 데이터 조회 실패", {
      errorCode: "SUMMARY_DATA_FETCH_FAILED",
      error,
    });
    return create500Error(
      "SUMMARY_DATA_FETCH_FAILED",
      "Failed to fetch summary data"
    );
  }
}
