"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { recipeSchema } from "@/app/api/experiments/stream-object/schema";
import { useState } from "react";

export default function ObjectModePage() {
  const [customPrompt, setCustomPrompt] = useState(
    "Generate a lasagna recipe."
  );

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: recipeSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("Final object:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "object",
      schema: "recipe",
      prompt: customPrompt,
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          Object Mode - 레시피 생성기
        </h1>
        <p className="text-gray-600">
          streamObject의 'object' 모드를 사용하여 단일 구조화된 객체를 스트리밍합니다.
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
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            placeholder="레시피 생성을 위한 프롬프트를 입력하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !customPrompt.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "생성 중..." : "레시피 생성하기"}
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
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
            <span className="text-blue-800 font-medium">
              AI가 레시피를 생성하고 있습니다...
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
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {object.name || "레시피 이름"}
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">준비 시간</p>
                <p className="font-semibold text-gray-900">
                  {object.prepTime || "계산 중..."}
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">조리 시간</p>
                <p className="font-semibold text-gray-900">
                  {object.cookTime || "계산 중..."}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2 text-blue-600">
                  🥗
                </span>
                재료
              </h3>
              <ul className="space-y-2">
                {object.ingredients && object.ingredients.length > 0 ? (
                  object.ingredients.map((ingredient, index) => (
                    <li
                      key={`ingredient-${index}`}
                      className="flex items-start space-x-2"
                    >
                      <span className="text-blue-600 mt-1">•</span>
                      <span className="text-gray-700">{ingredient}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-400 italic">재료를 생성하는 중...</li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <span className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 text-green-600">
                  👨‍🍳
                </span>
                조리 방법
              </h3>
              <ol className="space-y-3">
                {object.steps && object.steps.length > 0 ? (
                  object.steps.map((step, index) => (
                    <li key={`step-${index}`} className="flex space-x-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </span>
                      <span className="text-gray-700 flex-1">{step}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-400 italic">
                    조리 방법을 생성하는 중...
                  </li>
                )}
              </ol>
            </div>
          </div>
        </div>
      )}

      {!object && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">🍳</span>
          </div>
          <p className="text-gray-500 text-lg">아직 생성된 레시피가 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 레시피를 생성해보세요.
          </p>
        </div>
      )}

      {/* Code Example */}
      <div className="mt-8 p-6 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-3">코드 예제</h3>
        <pre className="text-sm text-gray-300 overflow-x-auto">
          <code>{`const { object, submit } = useObject({
  api: "/api/experiments/stream-object",
  schema: recipeSchema,
});

// Submit with object mode
submit({
  mode: "object",
  schema: "recipe",
  prompt: "Generate a lasagna recipe."
});`}</code>
        </pre>
      </div>
    </div>
  );
}

