"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { taskSchema } from "@/app/api/experiments/stream-object/schema";
import { useState } from "react";

export default function AdvancedSettingsPage() {
  const [prompt, setPrompt] = useState(
    "Generate 3 tasks for building a React dashboard with charts and user management"
  );
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1000);
  const [topP, setTopP] = useState(1.0);

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/experiments/stream-object",
    schema: taskSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("Final tasks:", finalObject);
    },
  });

  const handleSubmit = () => {
    submit({
      mode: "array",
      schema: "task",
      prompt,
      temperature,
      maxTokens,
      topP,
    });
  };

  const tasks = Array.isArray(object) ? object : [];

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">
          Advanced Settings - 고급 설정
        </h1>
        <p className="text-gray-600">
          temperature, maxTokens, topP 등의 모델 파라미터를 조정하여 
          생성 결과를 세밀하게 제어할 수 있습니다.
        </p>
      </div>

      {/* Prompt Section */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          프롬프트
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          rows={3}
          placeholder="작업 생성을 위한 프롬프트를 입력하세요..."
        />
      </div>

      {/* Advanced Settings */}
      <div className="mb-6 space-y-6 p-6 bg-violet-50 rounded-lg border border-violet-200">
        <h3 className="text-lg font-semibold text-gray-900">고급 설정</h3>
        
        {/* Temperature */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Temperature
            </label>
            <span className="text-sm font-mono bg-white px-2 py-1 rounded border border-gray-300">
              {temperature.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>0.0 (결정론적)</span>
            <span>1.0 (균형)</span>
            <span>2.0 (창의적)</span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            낮을수록 일관되고 예측 가능한 결과, 높을수록 다양하고 창의적인 결과를 생성합니다.
          </p>
        </div>

        {/* Max Tokens */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Max Tokens
            </label>
            <span className="text-sm font-mono bg-white px-2 py-1 rounded border border-gray-300">
              {maxTokens}
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="4000"
            step="100"
            value={maxTokens}
            onChange={(e) => setMaxTokens(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>100</span>
            <span>2000</span>
            <span>4000</span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            생성할 최대 토큰 수를 제한합니다. 응답 길이를 제어할 때 사용합니다.
          </p>
        </div>

        {/* Top P */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700">
              Top P (Nucleus Sampling)
            </label>
            <span className="text-sm font-mono bg-white px-2 py-1 rounded border border-gray-300">
              {topP.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={topP}
            onChange={(e) => setTopP(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
          />
          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>0.0</span>
            <span>0.5</span>
            <span>1.0</span>
          </div>
          <p className="text-xs text-gray-600 mt-2">
            누적 확률이 이 값을 초과하는 토큰만 고려합니다. temperature의 대안으로 사용됩니다.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !prompt.trim()}
            className="px-6 py-3 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isLoading ? "생성 중..." : "작업 목록 생성하기"}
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

        <div className="p-4 bg-violet-50 rounded-lg border border-violet-200">
          <p className="text-sm text-violet-800">
            <strong>💡 Tip:</strong> temperature와 top_p를 동시에 사용하지 않는 것이 권장됩니다. 
            일반적으로 둘 중 하나만 조정하세요.
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-4 bg-violet-50 rounded-lg border border-violet-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-violet-600" />
            <span className="text-violet-800 font-medium">
              설정된 파라미터로 작업 목록을 생성하고 있습니다...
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
      {tasks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              생성된 작업 ({tasks.length}개)
            </h2>
          </div>

          {tasks.map((task, index) => (
            <div
              key={`task-${index}-${task?.title || index}`}
              className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-lg text-gray-900 flex-1">
                  {task?.title || "작업 제목"}
                </h3>
                <div className="flex gap-2">
                  {task?.priority && (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      task.priority === "critical"
                        ? "bg-red-100 text-red-700"
                        : task.priority === "high"
                        ? "bg-orange-100 text-orange-700"
                        : task.priority === "medium"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-700"
                    }`}>
                      {task.priority}
                    </span>
                  )}
                  {task?.status && (
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      task.status === "done"
                        ? "bg-green-100 text-green-700"
                        : task.status === "in-progress"
                        ? "bg-blue-100 text-blue-700"
                        : task.status === "review"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700"
                    }`}>
                      {task.status}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-gray-700 mb-3">
                {task?.description || "설명을 생성하는 중..."}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                {task?.assignee && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">담당자:</span>
                    <span>{task.assignee}</span>
                  </div>
                )}
                {task?.estimatedHours !== undefined && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">예상 시간:</span>
                    <span>{task.estimatedHours}h</span>
                  </div>
                )}
                {task?.dueDate && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold">마감일:</span>
                    <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {task?.tags && task.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {task.tags.map((tag: string, tagIndex: number) => (
                    <span
                      key={`tag-${tagIndex}`}
                      className="px-2 py-1 bg-violet-100 text-violet-700 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tasks.length === 0 && !isLoading && !error && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">⚙️</span>
          </div>
          <p className="text-gray-500 text-lg">아직 생성된 작업이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            고급 설정을 조정한 후 버튼을 클릭하여 작업을 생성해보세요.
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
  schema: taskSchema,
});

submit({
  mode: "array",
  schema: "task",
  prompt: "Generate tasks...",
  temperature: 0.7,    // 창의성 조절
  maxTokens: 1000,     // 최대 길이 제한
  topP: 1.0            // 샘플링 제어
});

// Server-side
const result = streamObject({
  model: openai('gpt-4o'),
  output: 'array',
  schema: taskSchema,
  prompt: "Generate tasks...",
  temperature: 0.7,
  maxTokens: 1000,
  topP: 1.0
});`}</code>
        </pre>
      </div>
    </div>
  );
}

