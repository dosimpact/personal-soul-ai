"use client";
import { Markdown } from "@/components/markdown/markdown";
import type { SummaryQnASchema } from "@/lib/flin-overmind/prompt.entity";
import type { experimental_useObject as useObject } from "@ai-sdk/react";
import type { z } from "zod";
import { Search, MessageCircle, HelpCircle } from "lucide-react";

// QnA 말풍선 컴포넌트
const QnABubble = ({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) => (
  <div className="mb-6 p-4 sm:p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
    <div className="space-y-4">
      {/* 질문 섹션 */}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="mb-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
              질문
            </span>
          </div>
          <div className="prose dark:prose-invert prose-sm max-w-none text-gray-800 dark:text-gray-200 leading-relaxed">
            <Markdown>{question}</Markdown>
          </div>
        </div>
      </div>

      {/* 구분선 */}
      <div className="border-t border-gray-200 dark:border-gray-700 my-4" />

      {/* 답변 섹션 */}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="mb-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
              답변
            </span>
          </div>
          <div className="prose dark:prose-invert prose-sm max-w-none text-gray-800 dark:text-gray-200 leading-relaxed">
            <Markdown>{answer}</Markdown>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// QnA 그룹 렌더러 컴포넌트
const QnAGroupRenderer = ({
  qnaPairs,
}: {
  qnaPairs: Array<{ question: string; answer: string }>;
}) => {
  return (
    <div className="space-y-4">
      {qnaPairs.map((pair, index) => (
        <QnABubble
          key={`qna-${index}-${pair.question.slice(0, 20)}`}
          question={pair.question}
          answer={pair.answer}
        />
      ))}
    </div>
  );
};

const QnAStreamSummary = ({
  streamObjectQnA,
}: {
  streamObjectQnA: ReturnType<typeof useObject>;
}) => {
  const { object, isLoading } = streamObjectQnA;

  // object가 배열인지 확인하는 타입 가드
  const isQnAArray = (
    obj: unknown
  ): obj is z.infer<typeof SummaryQnASchema>[] => {
    return Array.isArray(obj) && obj.length > 0;
  };

  // QnA 아이템들을 질문-답변 쌍으로 그룹화
  const groupQnAItems = (items: z.infer<typeof SummaryQnASchema>[]) => {
    const pairs: Array<{ question: string; answer: string }> = [];
    let currentQuestion = "";
    let currentAnswer = "";

    for (const item of items) {
      if (item.type === "question") {
        // 이전 질문-답변 쌍이 있으면 저장
        if (currentQuestion && currentAnswer) {
          pairs.push({ question: currentQuestion, answer: currentAnswer });
        }
        // 새로운 질문 시작
        currentQuestion = item.text;
        currentAnswer = "";
      } else if (item.type === "answer") {
        currentAnswer = item.text;
      }
    }

    // 마지막 질문-답변 쌍 저장
    if (currentQuestion && currentAnswer) {
      pairs.push({ question: currentQuestion, answer: currentAnswer });
    }

    return pairs;
  };

  return (
    <div className="min-h-screen leading-[1.5]">
      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        {/* 결과 표시 섹션 */}
        {isQnAArray(object) && (
          <div className="animate-fade-in">
            <QnAGroupRenderer qnaPairs={groupQnAItems(object)} />
          </div>
        )}

        {/* 로딩 상태 표시 */}
        {isLoading && (
          <div className="text-center py-4 sm:py-12 px-2 sm:px-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600" />
            <div className="mt-3 sm:mt-6 space-y-1 sm:space-y-2">
              <p className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white">
                AI가 사고 확장 노트을 생성하고 있습니다...
              </p>
              <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
                잠시만 기다려주세요. 질문과 답변을 분석하고 요약하고 있습니다.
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
              사고 확장 노트을 시작해보세요
            </h3>
            <p className="text-xs sm:text-base text-gray-600 dark:text-gray-400 px-2 sm:px-4">
              YouTube 비디오 ID를 입력하고 질문과 답변 요약 생성을 시작하세요
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QnAStreamSummary;
