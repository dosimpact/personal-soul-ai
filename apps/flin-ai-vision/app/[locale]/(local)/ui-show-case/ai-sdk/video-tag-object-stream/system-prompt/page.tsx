"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { productSchema } from "@/app/api/experiments/stream-object/schema";
import { useState } from "react";

interface SystemPromptExample {
  title: string;
  system: string;
  prompt: string;
  description: string;
}

const SYSTEM_EXAMPLES: SystemPromptExample[] = [
  {
    title: "전문 마케터",
    system: "You are a professional product marketing expert with 10 years of experience. Create compelling product descriptions that highlight benefits and create emotional connections with customers. Use persuasive language and focus on solving customer problems.",
    prompt: "Create a product listing for wireless noise-canceling headphones",
    description: "마케팅 전문가 페르소나로 제품 설명 생성",
  },
  {
    title: "기술 리뷰어",
    system: "You are a technical product reviewer who focuses on detailed specifications, performance metrics, and objective analysis. Be thorough and precise in your descriptions. Include technical details that matter to informed buyers.",
    prompt: "Create a product listing for wireless noise-canceling headphones",
    description: "기술적 관점에서 제품 설명 생성",
  },
  {
    title: "친근한 판매원",
    system: "You are a friendly and enthusiastic salesperson who loves helping customers find products they'll love. Use casual, conversational language. Be warm and approachable in your descriptions.",
    prompt: "Create a product listing for wireless noise-canceling headphones",
    description: "친근한 톤으로 제품 설명 생성",
  },
];

export default function SystemPromptPage() {
  const [selectedExample, setSelectedExample] = useState<SystemPromptExample>(SYSTEM_EXAMPLES[0]);
  const [systemPrompt, setSystemPrompt] = useState(SYSTEM_EXAMPLES[0].system);
  const [userPrompt, setUserPrompt] = useState(SYSTEM_EXAMPLES[0].prompt);

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: productSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("Final product:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "object",
      schema: "product",
      system: systemPrompt,
      prompt: userPrompt,
    });
  };

  const handleExampleSelect = (example: SystemPromptExample) => {
    setSelectedExample(example);
    setSystemPrompt(example.system);
    setUserPrompt(example.prompt);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          System Prompt - AI 페르소나 설정
        </h1>
        <p className="text-gray-600">
          system 파라미터를 사용하여 AI의 행동과 톤을 제어합니다.
          동일한 요청도 system prompt에 따라 완전히 다른 결과를 생성할 수 있습니다.
        </p>
      </div>

      {/* Example Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          페르소나 예제 선택
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SYSTEM_EXAMPLES.map((example) => (
            <button
              key={example.title}
              type="button"
              onClick={() => handleExampleSelect(example)}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                selectedExample.title === example.title
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <p className="font-semibold text-gray-900 mb-1">{example.title}</p>
              <p className="text-xs text-gray-600">{example.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* System Prompt Section */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          System Prompt (AI 페르소나 설정)
        </label>
        <textarea
          value={systemPrompt}
          onChange={(e) => setSystemPrompt(e.target.value)}
          className="w-full p-3 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-indigo-50"
          rows={4}
          placeholder="AI의 역할과 행동 방식을 정의하세요..."
        />
        <p className="text-xs text-gray-500 mt-1">
          💡 System prompt는 AI의 전반적인 행동 방식을 설정합니다. 역할, 톤, 스타일 등을 지정하세요.
        </p>
      </div>

      {/* User Prompt Section */}
      <div className="mb-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            User Prompt (실제 요청)
          </label>
          <textarea
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={3}
            placeholder="생성할 내용을 요청하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !userPrompt.trim()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "생성 중..." : "제품 정보 생성하기"}
          </button>

          {isLoading && (
            <button
              type="button"
              onClick={stop}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              중지
            </button>
          )}
        </div>

        <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <p className="text-sm text-indigo-800">
            <strong>💡 Tip:</strong> 동일한 user prompt라도 system prompt를 변경하면 
            완전히 다른 스타일과 톤의 결과를 얻을 수 있습니다. 위의 예제들을 비교해보세요!
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600" />
            <span className="text-indigo-800 font-medium">
              AI가 {selectedExample.title} 페르소나로 제품 정보를 생성하고 있습니다...
            </span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-800 font-medium">오류가 발생했습니다:</p>
          <p className="text-red-600 text-sm mt-1">{error.message}</p>
        </div>
      )}

      {/* Result Display */}
      {object && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {object.name || "제품 이름"}
                </h2>
                <p className="text-sm text-gray-500">
                  페르소나: <span className="font-semibold">{selectedExample.title}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-indigo-600">
                  ${object.price?.toFixed(2) || "0.00"}
                </p>
                <p className="text-sm text-gray-500">{object.currency || "USD"}</p>
              </div>
            </div>

            <div className="mb-4">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                object.inStock
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}>
                {object.inStock ? "✓ 재고 있음" : "✗ 품절"}
              </span>
              {object.category && (
                <span className="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  {object.category}
                </span>
              )}
              {object.rating !== undefined && (
                <span className="ml-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                  ⭐ {object.rating.toFixed(1)}
                </span>
              )}
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">제품 설명</h3>
              <p className="text-gray-700 leading-relaxed">
                {object.description || "설명을 생성하는 중..."}
              </p>
            </div>

            {object.features && object.features.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">주요 특징</h3>
                <ul className="space-y-2">
                  {object.features.map((feature, index) => (
                    <li
                      key={`feature-${index}`}
                      className="flex items-start space-x-2"
                    >
                      <span className="text-indigo-600 mt-1 flex-shrink-0">✓</span>
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {!object && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🎭</span>
          </div>
          <p className="text-gray-500 text-lg">아직 생성된 제품 정보가 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 다양한 페르소나로 제품 정보를 생성해보세요.
          </p>
        </div>
      )}

      {/* Code Example */}
      <div className="mt-8 p-6 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-3">코드 예제</h3>
        <pre className="text-sm text-gray-300 overflow-x-auto">
          <code>{`// Client-side
const { object, submit } = useObject({
  api: "/api/experiments/stream-object",
  schema: productSchema,
});

submit({
  mode: "object",
  schema: "product",
  system: "You are a professional marketing expert...",
  prompt: "Create a product listing for headphones"
});

// Server-side
const result = streamObject({
  model: openai('gpt-4o'),
  output: 'object',
  schema: productSchema,
  system: "You are a professional marketing expert...",
  prompt: "Create a product listing for headphones"
});`}</code>
        </pre>
      </div>
    </div>
  );
}

