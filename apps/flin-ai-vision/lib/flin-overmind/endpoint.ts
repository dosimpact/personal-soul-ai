import "server-only";
import axios from "axios";

const tirmSlash = (endpoint: string) => endpoint.replace(/\/+$/, "");

// axios 인스턴스 생성
export const flinOvermindClient = axios.create({
  baseURL: tirmSlash(`${process.env.FLIN_API_END_POINTS}`),
  headers: {
    "Content-Type": "application/json",
    "X-Flin-Auth": process.env.FLIN_API_KEY || "",
  },
  timeout: 30000, // 30초 타임아웃
});

// 에러 처리 인터셉터
flinOvermindClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Flin AI API Error:", error.response?.data || error.message);
    // TODO : Sentry Logger
    return Promise.reject(error);
  }
);
