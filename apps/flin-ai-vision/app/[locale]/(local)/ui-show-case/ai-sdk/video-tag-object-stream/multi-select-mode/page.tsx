"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { useState } from "react";
import { z } from "zod";

// Multi-select schema - 여러 태그를 선택하는 객체
const multiSelectSchema = z.object({
  selectedTags: z
    .array(
      z.object({
        tag: z
          .enum([
            "technology",
            "business",
            "education",
            "entertainment",
            "health",
            "science",
            "sports",
            "travel",
            "food",
            "lifestyle",
          ])
          .describe("Selected tag"),
        confidence: z
          .number()
          .min(0)
          .max(100)
          .describe("Confidence score for this specific tag (0-100)"),
        reason: z
          .string()
          .describe("Brief explanation for why this tag was selected"),
      })
    )
    .describe(
      "Array of selected tags, each with individual confidence score and reasoning"
    ),
});

interface ExamplePrompt {
  title: string;
  prompt: string;
  description: string;
}

const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    title: "비디오 콘텐츠 태깅",
    prompt:
      "Analyze this video description and select all relevant tags: 'Learn how to build AI-powered web applications using Next.js, OpenAI, and modern web technologies. This tutorial covers deployment strategies and best practices.'",
    description: "비디오 설명에서 관련 태그 모두 선택",
  },
  {
    title: "블로그 포스트 분류",
    prompt:
      "Categorize this blog post: 'Top 10 healthy breakfast recipes for busy professionals. Quick, nutritious meals you can prepare in under 15 minutes.'",
    description: "블로그 포스트의 모든 관련 카테고리 선택",
  },
  {
    title: "제품 카테고리 분류",
    prompt:
      "Classify this product: 'Smartwatch with fitness tracking, heart rate monitor, GPS, and mobile payment capabilities.'",
    description: "제품이 속하는 모든 카테고리 선택",
  },
];

const TAG_COLORS: Record<string, string> = {
  technology: "bg-blue-100 text-blue-800",
  business: "bg-purple-100 text-purple-800",
  education: "bg-green-100 text-green-800",
  entertainment: "bg-pink-100 text-pink-800",
  health: "bg-red-100 text-red-800",
  science: "bg-indigo-100 text-indigo-800",
  sports: "bg-orange-100 text-orange-800",
  travel: "bg-teal-100 text-teal-800",
  food: "bg-yellow-100 text-yellow-800",
  lifestyle: "bg-gray-100 text-gray-800",
};

export default function MultiSelectModePage() {
  const [selectedExample, setSelectedExample] = useState<ExamplePrompt>(
    EXAMPLE_PROMPTS[0]
  );
  const [customPrompt, setCustomPrompt] = useState(EXAMPLE_PROMPTS[0].prompt);

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: multiSelectSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("Final multi-select result:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "object",
      schema: "multiSelect",
      prompt: customPrompt,
    });
  };

  const handleExampleSelect = (example: ExamplePrompt) => {
    setSelectedExample(example);
    setCustomPrompt(example.prompt);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          Multi-Select Mode - 다중 선택
        </h1>
        <p className="text-gray-600">
          Array of Enums를 사용하여 미리 정의된 값들 중 여러 개를 선택할 수
          있습니다. 태깅, 다중 카테고리 분류, 멀티 레이블 분석 등에 유용합니다.
        </p>
      </div>

      {/* Example Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          예제 선택
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example.title}
              type="button"
              onClick={() => handleExampleSelect(example)}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                selectedExample.title === example.title
                  ? "border-cyan-500 bg-cyan-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <p className="font-semibold text-gray-900 mb-1">
                {example.title}
              </p>
              <p className="text-xs text-gray-600">{example.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Available Tags Info */}
      <div className="mb-6 p-4 bg-cyan-50 rounded-lg border border-cyan-200">
        <p className="text-sm font-semibold text-cyan-900 mb-2">
          📌 사용 가능한 태그 목록:
        </p>
        <div className="flex flex-wrap gap-2">
          {Object.keys(TAG_COLORS).map((tag) => (
            <span
              key={tag}
              className={`px-3 py-1 rounded-full text-xs font-medium ${TAG_COLORS[tag]}`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Input Section */}
      <div className="mb-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            프롬프트
          </label>
          <textarea
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            rows={4}
            placeholder="분석할 내용을 입력하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !customPrompt.trim()}
            className="px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "분석 중..." : "태그 선택하기"}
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

        <div className="p-4 bg-cyan-50 rounded-lg border border-cyan-200">
          <p className="text-sm text-cyan-800">
            <strong>💡 Tip:</strong> Enum 모드는 단일 값만 선택하지만, Object
            모드에서 Array of Enums를 사용하면 여러 개를 선택할 수 있습니다!
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-cyan-50 rounded-lg border border-cyan-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600" />
            <span className="text-cyan-800 font-medium">
              AI가 관련 태그들을 선택하고 있습니다...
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
      {object && object.selectedTags && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">선택 결과</h2>
            </div>

            {/* Selected Tags with Individual Details */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                선택된 태그 ({object.selectedTags.length}개):
              </h3>
              <div className="space-y-4">
                {object.selectedTags.length > 0 ? (
                  object.selectedTags.map((item: any, index: number) => (
                    <div
                      key={`selected-${index}`}
                      className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                            TAG_COLORS[item.tag] || "bg-gray-100 text-gray-800"
                          } shadow-sm`}
                        >
                          <span className="text-lg">✓</span>
                          {item.tag}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">신뢰도:</span>
                          <div className="relative w-24 h-6 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="absolute h-full bg-gradient-to-r from-cyan-400 to-cyan-600 transition-all duration-500"
                              style={{ width: `${item.confidence}%` }}
                            />
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-gray-900">
                              {item.confidence}%
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-gray-600 mb-1">
                          선택 이유:
                        </p>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {item.reason}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic">태그를 선택하는 중...</p>
                )}
              </div>
            </div>
          </div>

          {/* Visual Comparison: Single vs Multi */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              📊 단일 선택 vs 다중 선택 비교
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-lg border border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Enum Mode (단일 선택)
                </p>
                <code className="text-xs text-gray-600 block mb-2">
                  output: 'enum'
                </code>
                <div className="p-2 bg-orange-50 rounded">
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                    technology
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-2">✗ 하나만 선택 가능</p>
              </div>
              <div className="p-4 bg-white rounded-lg border border-cyan-300 border-2">
                <p className="text-sm font-semibold text-cyan-700 mb-2">
                  Array of Enums (다중 선택) ✓
                </p>
                <code className="text-xs text-cyan-600 block mb-2">
                  z.array(z.enum([...]))
                </code>
                <div className="p-2 bg-cyan-50 rounded flex flex-wrap gap-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                    technology
                  </span>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                    education
                  </span>
                  <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                    business
                  </span>
                </div>
                <p className="text-xs text-cyan-600 mt-2 font-medium">
                  ✓ 여러 개 선택 가능
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!object && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🏷️</span>
          </div>
          <p className="text-gray-500 text-lg">아직 선택된 태그가 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 관련 태그들을 선택해보세요.
          </p>
        </div>
      )}

      {/* Code Example */}
      <div className="mt-8 p-6 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-3">코드 예제</h3>
        <pre className="text-sm text-gray-300 overflow-x-auto">
          <code>{`// Schema 정의 - Array of Objects with Enums
const multiSelectSchema = z.object({
  selectedTags: z.array(
    z.object({
      tag: z.enum([
        "technology", "business", "education", 
        "entertainment", "health", "science"
      ]),
      confidence: z.number().min(0).max(100),
      reason: z.string()
    })
  )
});

// Client-side
const { object, submit } = useObject({
  api: "/api/experiments/stream-object",
  schema: multiSelectSchema,
});

submit({
  mode: "object",
  schema: "multiSelect",
  prompt: "Analyze and select all relevant tags..."
});

// 결과
{
  selectedTags: [
    { tag: "technology", confidence: 95, reason: "..." },
    { tag: "education", confidence: 88, reason: "..." },
    { tag: "business", confidence: 82, reason: "..." }
  ]
}`}</code>
        </pre>
      </div>
    </div>
  );
}
