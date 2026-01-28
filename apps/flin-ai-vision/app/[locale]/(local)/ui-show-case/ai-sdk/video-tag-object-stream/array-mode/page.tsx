"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { characterSchema } from "@/app/api/experiments/stream-object/schema";
import { useState } from "react";

export default function ArrayModePage() {
  const [customPrompt, setCustomPrompt] = useState(
    "Generate 3 hero descriptions for a fantasy role playing game."
  );

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: characterSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("Final array:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "array",
      schema: "character",
      prompt: customPrompt,
    });
  };

  // Cast object to array for type safety
  const characters = Array.isArray(object) ? object : [];

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          Array Mode - 캐릭터 생성기
        </h1>
        <p className="text-gray-600">
          streamObject의 'array' 모드를 사용하여 구조화된 객체 배열을 스트리밍합니다. elementStream을 통해 완성된 배열 요소를 순차적으로 받을 수 있습니다.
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
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            rows={3}
            placeholder="캐릭터 생성을 위한 프롬프트를 입력하세요..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !customPrompt.trim()}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "생성 중..." : "캐릭터 생성하기"}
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

        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-sm text-purple-800">
            <strong>💡 Tip:</strong> Array 모드에서는 schema에 배열 요소의 스키마를 정의하고, elementStream을 사용하여 완성된 각 요소를 순차적으로 처리할 수 있습니다.
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600" />
            <span className="text-purple-800 font-medium">
              AI가 캐릭터를 생성하고 있습니다...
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
      {characters.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              생성된 캐릭터 ({characters.length}명)
            </h2>
          </div>

          {characters.map((character, index) => (
            <div
              key={`character-${index}-${character?.name || index}`}
              className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">
                      {character?.name?.[0] || "?"}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-xl text-gray-900">
                      {character?.name || "이름 없음"}
                    </h3>
                    {character?.level !== undefined && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                        Lv. {character.level}
                      </span>
                    )}
                  </div>

                  {character?.class && (
                    <p className="text-sm text-gray-600 mb-3">
                      <span className="font-semibold">클래스:</span>{" "}
                      <span className="text-purple-600">{character.class}</span>
                    </p>
                  )}

                  <p className="text-gray-700 leading-relaxed">
                    {character?.description || "설명을 생성하는 중..."}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {characters.length === 0 && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">⚔️</span>
          </div>
          <p className="text-gray-500 text-lg">
            아직 생성된 캐릭터가 없습니다.
          </p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 캐릭터를 생성해보세요.
          </p>
        </div>
      )}

      {/* Code Example */}
      <div className="mt-8 p-6 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-3">코드 예제</h3>
        <pre className="text-sm text-gray-300 overflow-x-auto">
          <code>{`const { object, submit } = useObject({
  api: "/api/experiments/stream-object",
  schema: characterSchema, // 배열 요소의 스키마
});

// Submit with array mode
submit({
  mode: "array",
  schema: "character",
  prompt: "Generate 3 hero descriptions."
});

// Server-side with elementStream
const { elementStream } = streamObject({
  model: openai('gpt-4o'),
  output: 'array',
  schema: characterSchema,
  prompt: '...'
});

for await (const character of elementStream) {
  console.log(character); // 완성된 각 캐릭터
}`}</code>
        </pre>
      </div>
    </div>
  );
}

