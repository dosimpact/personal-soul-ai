"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { useState } from "react";
import { z } from "zod";

export default function NoSchemaModePage() {
  const [customPrompt, setCustomPrompt] = useState(
    "Generate a JSON object with information about the planet Mars, including its size, distance from the sun, notable features, and moons."
  );

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: z.any(), // no-schema mode accepts any structure
    onFinish: ({ object: finalObject }) => {
      console.log("Final object:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "no-schema",
      prompt: customPrompt,
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          No-Schema Mode - 자유 형식 JSON 생성
        </h1>
        <p className="text-gray-600">
          streamObject의 'no-schema' 모드를 사용하여 스키마 없이 자유로운 형식의 JSON을 생성합니다. 
          스키마 검증 없이 LLM이 자유롭게 JSON 구조를 결정합니다.
        </p>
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
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            rows={4}
            placeholder="JSON 생성을 위한 프롬프트를 입력하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !customPrompt.trim()}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "생성 중..." : "JSON 생성하기"}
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

        <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
          <p className="text-sm text-emerald-800">
            <strong>💡 Tip:</strong> No-schema 모드는 스키마 정의 없이 자유로운 JSON을 생성할 때 유용합니다. 
            단, 타입 안정성이 보장되지 않으므로 결과를 사용할 때 주의가 필요합니다.
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600" />
            <span className="text-emerald-800 font-medium">
              AI가 JSON을 생성하고 있습니다...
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
          <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              생성된 JSON
            </h2>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(object, null, 2));
                alert("클립보드에 복사되었습니다!");
              }}
              className="px-3 py-1 text-sm bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
            >
              복사
            </button>
          </div>
          <div className="p-6">
            <pre className="text-sm text-gray-800 overflow-x-auto bg-gray-50 p-4 rounded-lg border border-gray-200">
              <code>{JSON.stringify(object, null, 2)}</code>
            </pre>
          </div>

          {/* Visual representation if possible */}
          <div className="p-6 border-t border-gray-200">
            <h3 className="text-md font-semibold text-gray-900 mb-3">
              구조화된 뷰
            </h3>
            <div className="space-y-3">
              {Object.entries(object as Record<string, unknown>).map(([key, value]) => (
                <div key={key} className="border-l-4 border-emerald-500 pl-4 py-2">
                  <p className="font-semibold text-gray-700 mb-1">{key}</p>
                  <p className="text-gray-600 text-sm">
                    {typeof value === "object" && value !== null
                      ? JSON.stringify(value)
                      : String(value)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!object && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">📄</span>
          </div>
          <p className="text-gray-500 text-lg">아직 생성된 JSON이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 JSON을 생성해보세요.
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
  // no schema needed!
});

submit({
  mode: "no-schema",
  prompt: "Generate a JSON object about Mars."
});

// Server-side
const { partialObjectStream } = streamObject({
  model: openai('gpt-4o'),
  output: 'no-schema',
  prompt: 'Generate a lasagna recipe.',
});

for await (const partialObject of partialObjectStream) {
  console.clear();
  console.log(partialObject);
}`}</code>
        </pre>
      </div>
    </div>
  );
}

