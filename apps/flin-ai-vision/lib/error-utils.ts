import { NextResponse } from "next/server";

// 에러 응답 생성 함수
export const createErrorResponse = (
  code: string,
  message: string,
  status: number
) => {
  return NextResponse.json(
    {
      error: message,
      code,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
};

// 400 에러 응답 생성
export const create400Error = (code: string, message: string) =>
  createErrorResponse(code, message, 400);

// 500 에러 응답 생성
export const create500Error = (code: string, message: string) =>
  createErrorResponse(code, message, 500);

// 401 에러 응답 생성 (인증 실패)
export const create401Error = (code: string, message: string) =>
  createErrorResponse(code, message, 401);

// 403 에러 응답 생성 (권한 없음)
export const create403Error = (code: string, message: string) =>
  createErrorResponse(code, message, 403);

// 404 에러 응답 생성 (리소스 없음)
export const create404Error = (code: string, message: string) =>
  createErrorResponse(code, message, 404);

// 422 에러 응답 생성 (유효성 검사 실패)
export const create422Error = (code: string, message: string) =>
  createErrorResponse(code, message, 422);
