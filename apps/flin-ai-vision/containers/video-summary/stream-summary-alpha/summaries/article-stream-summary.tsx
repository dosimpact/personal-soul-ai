"use client";
import { Markdown } from "@/components/markdown/markdown-article-alpha";
import type { SummaryArticleSchema } from "@/lib/flin-overmind/prompt.entity";
import type { experimental_useObject as useObject } from "@ai-sdk/react";
import type { z } from "zod";
import { Search } from "lucide-react";

// SummaryTitle 컴포넌트
const SummaryTitle = ({ text }: { text: string }) => (
  <div className="mb-4 sm:mb-8 p-4 ">
    <h1 className="leading-[1.5] text-[32px] font-bold text-gray-900 dark:text-white bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
      {text}
    </h1>
  </div>
);

// Heading 컴포넌트 - 아이콘과 함께
const Heading = ({ text }: { text: string }) => {
  return (
    <div className="mt-10 mb-3 sm:mb-6 flex items-center gap-2 sm:gap-3">
      <h2 className="leading-[1.5] text-lg sm:text-2xl font-semibold text-gray-800 dark:text-gray-200">
        {text}
      </h2>
    </div>
  );
};

// Paragraph 컴포넌트 - 타임스탬프와 재생 버튼 포함
const Paragraph = ({
  text,
  timestamp,
}: {
  text: string;
  timestamp: string | null;
}) => (
  <div className="mb-3 sm:mb-6 p-3 sm:p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
    <div className="leading-[1.5] prose dark:prose-invert max-w-none">
      <Markdown>{text}</Markdown>
    </div>
  </div>
);

// ArticleContentRenderer 컴포넌트
const ArticleContentRenderer = ({
  item,
}: {
  item: z.infer<typeof SummaryArticleSchema>;
}) => {
  switch (item.type) {
    case "summary_title":
      return <SummaryTitle text={item.text} />;

    case "heading":
      return <Heading text={item.text} />;

    case "paragraph":
      return <Paragraph text={item.text} timestamp={item.timestamp} />;

    default:
      return null;
  }
};

const ArticleStreamSummary = ({
  streamObjectArticle,
  textContent,
  isTextLoading,
}: {
  streamObjectArticle: ReturnType<typeof useObject>;
  textContent?: string;
  isTextLoading?: boolean;
}) => {
  const { object, isLoading } = streamObjectArticle;

  // 타입 가드 함수
  const isValidArticleItem = (
    item: unknown
  ): item is z.infer<typeof SummaryArticleSchema> => {
    if (!item || typeof item !== "object" || item === null) return false;
    const obj = item as Record<string, unknown>;
    return "type" in obj && "text" in obj;
  };

  // text stream을 사용하는 경우
  if (textContent !== undefined) {
    return (
      <div className="min-h-screen leading-[1.5]">
        <div className="max-w-6xl mx-auto p-2">
          {/* text stream 결과 표시 */}
          {textContent && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-2 sm:p-6">
                <div className="prose dark:prose-invert max-w-none">
                  <Markdown>{textContent}</Markdown>
                </div>
              </div>
            </div>
          )}

          {/* text stream 로딩 상태 표시 */}
          {isTextLoading && (
            <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600" />
              <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-2">
                <p className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">
                  AI가 아티클을 생성하고 있습니다...
                </p>
                <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
                  잠시만 기다려주세요. 요약이 완성되면 자동으로 표시됩니다.
                </p>
              </div>
            </div>
          )}

          {/* text stream 초기 상태 표시 */}
          {!textContent && !isTextLoading && (
            <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
              <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-3 sm:mb-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <Search className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
              </div>
              <h3 className="text-base sm:text-xl font-semibold text-gray-900 dark:text-white mb-1 sm:mb-2">
                요약을 시작해보세요
              </h3>
              <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
                YouTube 비디오 ID를 입력하고 요약 생성을 시작하세요
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 기존 object stream 로직
  return (
    <div className="min-h-screen leading-[1.5]">
      <div className="max-w-6xl mx-auto p-2">
        {/* 결과 표시 섹션 */}
        {object && object.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-2 sm:p-6">
              {object.map((item, index) => {
                if (!isValidArticleItem(item)) return null;
                return (
                  <div
                    key={`${item.type}-${index}`}
                    className="animate-fade-in"
                  >
                    <ArticleContentRenderer item={item} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 로딩 상태 표시 */}
        {isLoading && (
          <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600" />
            <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-2">
              <p className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">
                AI가 아티클을 생성하고 있습니다...
              </p>
              <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
                잠시만 기다려주세요. 요약이 완성되면 자동으로 표시됩니다.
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
              요약을 시작해보세요
            </h3>
            <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
              YouTube 비디오 ID를 입력하고 요약 생성을 시작하세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleStreamSummary;
