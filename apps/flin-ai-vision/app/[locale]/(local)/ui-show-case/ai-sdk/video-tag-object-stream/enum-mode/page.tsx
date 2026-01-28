"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { useState } from "react";
import { z } from "zod";

const GENRE_OPTIONS = ["action", "comedy", "drama", "horror", "sci-fi", "thriller", "romance", "fantasy"];
const SENTIMENT_OPTIONS = ["positive", "negative", "neutral", "mixed"];
const PRIORITY_OPTIONS = ["low", "medium", "high", "urgent"];

interface ExamplePrompt {
  title: string;
  prompt: string;
  enumValues: string[];
  description: string;
}

const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    title: "영화 장르 분류",
    prompt: 'Classify the genre of this movie plot: "A group of astronauts travel through a wormhole in search of a new habitable planet for humanity."',
    enumValues: GENRE_OPTIONS,
    description: "영화 줄거리를 기반으로 장르를 분류합니다.",
  },
  {
    title: "감정 분석",
    prompt: "Analyze the sentiment of this review: 'The product works well but the customer service was disappointing.'",
    enumValues: SENTIMENT_OPTIONS,
    description: "텍스트의 감정을 분석합니다.",
  },
  {
    title: "우선순위 판단",
    prompt: "Determine the priority of this task: 'Update the user documentation with new feature descriptions.'",
    enumValues: PRIORITY_OPTIONS,
    description: "작업의 우선순위를 판단합니다.",
  },
];

export default function EnumModePage() {
  const [selectedExample, setSelectedExample] = useState<ExamplePrompt>(EXAMPLE_PROMPTS[0]);
  const [customPrompt, setCustomPrompt] = useState(EXAMPLE_PROMPTS[0].prompt);
  const [enumValues, setEnumValues] = useState(EXAMPLE_PROMPTS[0].enumValues);
  const [newEnumValue, setNewEnumValue] = useState("");

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: z.string(), // enum mode returns a string
    onFinish: ({ object: finalObject }) => {
      console.log("Final enum value:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "enum",
      prompt: customPrompt,
      enumValues: enumValues,
    });
  };

  const handleExampleSelect = (example: ExamplePrompt) => {
    setSelectedExample(example);
    setCustomPrompt(example.prompt);
    setEnumValues(example.enumValues);
  };

  const handleAddEnumValue = () => {
    if (newEnumValue.trim() && !enumValues.includes(newEnumValue.trim())) {
      setEnumValues([...enumValues, newEnumValue.trim()]);
      setNewEnumValue("");
    }
  };

  const handleRemoveEnumValue = (value: string) => {
    setEnumValues(enumValues.filter((v) => v !== value));
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          Enum Mode - 분류 및 선택
        </h1>
        <p className="text-gray-600">
          streamObject의 'enum' 모드를 사용하여 미리 정의된 값들 중 하나를 선택합니다.
          분류, 카테고리 선택, 감정 분석 등에 유용합니다.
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
                  ? "border-orange-500 bg-orange-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <p className="font-semibold text-gray-900 mb-1">{example.title}</p>
              <p className="text-xs text-gray-600">{example.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Enum Values Configuration */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          가능한 값들 (Enum Values)
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newEnumValue}
            onChange={(e) => setNewEnumValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddEnumValue()}
            placeholder="새 값 추가..."
            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
          />
          <button
            type="button"
            onClick={handleAddEnumValue}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
          >
            추가
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {enumValues.map((value) => (
            <span
              key={value}
              className="inline-flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium"
            >
              {value}
              <button
                type="button"
                onClick={() => handleRemoveEnumValue(value)}
                className="hover:text-orange-900"
              >
                ×
              </button>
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
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            rows={4}
            placeholder="분류할 내용을 입력하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !customPrompt.trim() || enumValues.length === 0}
            className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "분류 중..." : "분류하기"}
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

        <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
          <p className="text-sm text-orange-800">
            <strong>💡 Tip:</strong> Enum 모드는 정해진 선택지 중 하나를 선택해야 할 때 유용합니다.
            LLM이 미리 정의된 값들 중에서만 선택하도록 강제합니다.
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-600" />
            <span className="text-orange-800 font-medium">
              AI가 분류하고 있습니다...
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
      {object && typeof object === "string" && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">분류 결과</h2>
          
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-orange-400 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span className="text-white font-bold text-3xl">{object}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{object}</p>
              <p className="text-gray-600 mt-2">선택된 카테고리</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-2">가능했던 모든 값들:</p>
            <div className="flex flex-wrap gap-2">
              {enumValues.map((value) => (
                <span
                  key={value}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    value === object
                      ? "bg-orange-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {value}
                  {value === object && " ✓"}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {!object && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🎯</span>
          </div>
          <p className="text-gray-500 text-lg">아직 분류 결과가 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 분류를 시작하세요.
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
});

submit({
  mode: "enum",
  prompt: "Classify the genre...",
  enumValues: ["action", "comedy", "drama", "horror", "sci-fi"]
});

// Server-side
const { partialObjectStream } = streamObject({
  model: openai('gpt-4o'),
  output: 'enum',
  enum: ['action', 'comedy', 'drama', 'horror', 'sci-fi'],
  prompt: 'Classify the genre of this movie plot: ...',
});

for await (const partialObject of partialObjectStream) {
  console.log(partialObject); // 선택된 enum 값
}`}</code>
        </pre>
      </div>
    </div>
  );
}

