"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Markdown } from "@/components/markdown/markdown";
import {
  PromptTypeEnum,
  Summary3LineSchema,
} from "@/lib/flin-overmind/prompt.entity";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { z } from "zod";
import { Search, Play } from "lucide-react";
import { useEffect, useCallback } from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";

// 핵심요약 제목 컴포넌트
const SummaryTitle = ({ text }: { text: string }) => (
  <div className="mb-4 sm:mb-8 text-center">
    <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
      {text}
    </h1>
  </div>
);

// 핵심요약 내용 컴포넌트
const ThreeLineContent = ({ text }: { text: string }) => (
  <div className=" bg-white dark:bg-gray-800 rounded-lg text-lg leading-[1.5]">
    <div className="prose dark:prose-invert max-w-none">
      <Markdown>{text}</Markdown>
    </div>
  </div>
);

// 핵심요약 렌더러 컴포넌트
const ThreeLineContentRenderer = ({
  item,
}: {
  item: z.infer<typeof Summary3LineSchema>;
}) => {
  switch (item.type) {
    case "summary_3line":
      return <ThreeLineContent text={item.text} />;

    default:
      return null;
  }
};

const ThreeLineStreamSummary = ({
  streamObject3line,
}: {
  streamObject3line: ReturnType<typeof useObject>;
}) => {
  const { object, isLoading } = streamObject3line;

  // 타입 가드 함수
  const isValidThreeLineItem = (
    item: unknown
  ): item is z.infer<typeof Summary3LineSchema> => {
    if (!item || typeof item !== "object" || item === null) return false;
    const obj = item as Record<string, unknown>;
    return "type" in obj && "text" in obj;
  };

  return (
    <div className="min-h-screen leading-[1.5]">
      <div className="max-w-6xl mx-auto p-1">
        {/* 결과 표시 섹션 */}
        {object && object.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="">
              {object.map((item, index) => {
                if (!isValidThreeLineItem(item)) return null;
                return (
                  <div
                    key={`${item.type}-${index}`}
                    className="animate-fade-in"
                  >
                    <ThreeLineContentRenderer item={item} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 로딩 상태 표시 */}
        {isLoading && (
          <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-green-600" />
            <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-2">
              <p className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">
                AI가 핵심요약을 생성하고 있습니다...
              </p>
              <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
                잠시만 기다려주세요. 핵심 내용을 3줄로 요약하고 있습니다.
              </p>
            </div>
          </div>
        )}

        {/* 초기 상태 표시 */}
        {!object && !isLoading && (
          <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-3 sm:mb-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
            </div>
            <h3 className="text-base sm:text-xl font-semibold text-gray-900 dark:text-white mb-1 sm:mb-2">
              핵심요약을 시작해보세요
            </h3>
            <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
              YouTube 비디오 ID를 입력하고 핵심 핵심요약 생성을 시작하세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThreeLineStreamSummary;
