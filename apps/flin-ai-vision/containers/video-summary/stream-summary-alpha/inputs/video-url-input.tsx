"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { amplitudeLogger } from "@/lib/amplitude";
import { useState, useEffect } from "react";
import { extractVideoId } from "@/components/utils/youtube-url-parser";

// 비디오 ID 입력 폼 컴포넌트
export const VideoIdForm = ({
  onSubmit,
  isLoading,
  initialVideoId,
}: {
  onSubmit: (videoId: string) => void;
  isLoading: boolean;
  initialVideoId: string;
}) => {
  const [inputValue, setInputValue] = useState("");

  // initialVideoId가 있으면 YouTube URL을 만들어서 초기값으로 설정
  useEffect(() => {
    if (initialVideoId?.trim()) {
      const youtubeUrl = `https://www.youtube.com/watch?v=${initialVideoId}`;
      setInputValue(youtubeUrl);
    }
  }, [initialVideoId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    amplitudeLogger.logClick("summary:start");

    const videoId = extractVideoId(inputValue);

    if (videoId) {
      onSubmit(videoId);
    }
  };

  const getInputType = () => {
    const videoId = extractVideoId(inputValue);
    if (videoId) {
      return "success";
    }
    if (inputValue?.trim() && !videoId) {
      return "error";
    }
    return "neutral";
  };

  const getInputBorderColor = () => {
    const type = getInputType();
    switch (type) {
      case "success":
        return "border-green-500 focus:border-green-500 focus:ring-green-500";
      case "error":
        return "border-red-500 focus:border-red-500 focus:ring-red-500";
      default:
        return "border-gray-300 focus:border-blue-500 focus:ring-blue-500";
    }
  };

  const getStatusMessage = () => {
    const videoId = extractVideoId(inputValue);

    if (inputValue?.trim() && !videoId) {
      return (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <div className="w-2 h-2 bg-red-500 rounded-full" />
          <span className="break-words">
            올바른 YouTube 링크 또는 비디오 ID를 입력해주세요
          </span>
        </div>
      );
    }
    return null;
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl mx-auto px-2 sm:px-0 mb-[56px]"
    >
      <div>
        <div className="">
          <div className="text-center text-[32px] font-bold text-gray-900 dark:text-white bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            쏟아지는 정보를 3분 만에 이해해보세요!
          </div>
          <p className="text-center text-gray-500 mt-1">
            유튜브 링크를 입력하고 AI가 생성한 요약을 확인하세요
          </p>
          <div className="h-[32px]" />
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 ">
            <Input
              type="text"
              placeholder="유튜브 링크를 입력하세요"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className={`min-h-[36px] flex-1 text-sm sm:text-base ${getInputBorderColor()}`}
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={!extractVideoId(inputValue) || isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-6 py-2 sm:py-2 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base whitespace-nowrap"
            >
              {isLoading ? "생성 중..." : "요약 시작"}
            </Button>
          </div>
        </div>
        {/* 상태 메시지 */}
        <div className="mt-1">{getStatusMessage()}</div>
      </div>
    </form>
  );
};
