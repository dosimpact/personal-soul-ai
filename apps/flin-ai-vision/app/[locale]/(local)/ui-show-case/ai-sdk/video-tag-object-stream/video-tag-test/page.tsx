"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { useState } from "react";
import { z } from "zod";

// 실제 API 스키마와 일치하는 스키마
const videoScriptTagSchema = z.object({
  selectedTags: z
    .array(
      z.object({
        tag: z.string().array().describe("선택된 태그"),
        // tag: z
        //   .enum([
        //     "web-development",
        //     "app-development",
        //     "programming-languages",
        //     "server-infrastructure",
        //     "machine-learning",
        //     "generative-ai",
        //     "data-analysis",
        //     "product-management",
        //     "startup-business",
        //     "career-skills",
        //     "tech-news",
        //     "tools-productivity",
        //     "ux-research",
        //     "ui-design",
        //     "product-marketing",
        //     "performance-marketing",
        //   ])
        //   .describe("선택된 태그"),
        confidence: z
          .number()
          .min(0)
          .max(100)
          .describe("해당 태그에 대한 신뢰도 점수 (0-100)"),
        reason: z.string().describe("이 태그가 선택된 이유에 대한 간단한 설명"),
      })
    )
    .describe(
      "선택된 태그 배열. 각 태그는 신뢰도 점수와 선택 이유를 포함합니다."
    ),
  summary: z.string().optional().describe("비디오 스크립트의 간단한 요약"),
  mainCategory: z.string().optional().describe("비디오의 주요 카테고리"),
});

interface ExampleVideo {
  title: string;
  videoId: string;
  description: string;
}

const EXAMPLE_VIDEOS: ExampleVideo[] = [
  {
    title: "Next.js 튜토리얼",
    videoId: "dQw4w9WgXcQ",
    description: "웹 개발 관련 영상",
  },
  {
    title: "AI 머신러닝 강의",
    videoId: "jNQXAC9IVRw",
    description: "AI/ML 관련 영상",
  },
  {
    title: "스타트업 창업 가이드",
    videoId: "9bZkp7q19f0",
    description: "스타트업/비즈니스 관련 영상",
  },
];

const TAG_INFO: Record<
  string,
  { label: string; color: string; category: string }
> = {
  "web-development": {
    label: "웹 개발",
    color: "bg-blue-100 text-blue-800 border-blue-300",
    category: "개발",
  },
  "app-development": {
    label: "앱 개발",
    color: "bg-cyan-100 text-cyan-800 border-cyan-300",
    category: "개발",
  },
  "programming-languages": {
    label: "프로그래밍 언어",
    color: "bg-indigo-100 text-indigo-800 border-indigo-300",
    category: "개발",
  },
  "server-infrastructure": {
    label: "서버/인프라",
    color: "bg-slate-100 text-slate-800 border-slate-300",
    category: "개발",
  },
  "machine-learning": {
    label: "머신러닝",
    color: "bg-purple-100 text-purple-800 border-purple-300",
    category: "AI",
  },
  "generative-ai": {
    label: "생성형AI",
    color: "bg-violet-100 text-violet-800 border-violet-300",
    category: "AI",
  },
  "data-analysis": {
    label: "데이터분석",
    color: "bg-teal-100 text-teal-800 border-teal-300",
    category: "데이터",
  },
  "product-management": {
    label: "제품기획/관리",
    color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    category: "비즈니스",
  },
  "startup-business": {
    label: "스타트업/경영",
    color: "bg-green-100 text-green-800 border-green-300",
    category: "비즈니스",
  },
  "career-skills": {
    label: "커리어/스킬",
    color: "bg-lime-100 text-lime-800 border-lime-300",
    category: "성장",
  },
  "tech-news": {
    label: "최신기술/뉴스",
    color: "bg-orange-100 text-orange-800 border-orange-300",
    category: "트렌드",
  },
  "tools-productivity": {
    label: "도구/생산성",
    color: "bg-amber-100 text-amber-800 border-amber-300",
    category: "도구",
  },
  "ux-research": {
    label: "UX리서치",
    color: "bg-pink-100 text-pink-800 border-pink-300",
    category: "디자인",
  },
  "ui-design": {
    label: "UI디자인",
    color: "bg-rose-100 text-rose-800 border-rose-300",
    category: "디자인",
  },
  "product-marketing": {
    label: "프로덕트 마케팅",
    color: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300",
    category: "마케팅",
  },
  "performance-marketing": {
    label: "퍼포먼스 마케팅",
    color: "bg-red-100 text-red-800 border-red-300",
    category: "마케팅",
  },
};

// 카테고리별로 태그 그룹화
const TAG_CATEGORIES = Object.entries(TAG_INFO).reduce(
  (acc, [key, value]) => {
    if (!acc[value.category]) {
      acc[value.category] = [];
    }
    acc[value.category].push(key);
    return acc;
  },
  {} as Record<string, string[]>
);

export default function VideoTagTestPage() {
  const [videoId, setVideoId] = useState("");
  const [temperature, setTemperature] = useState(0.3);
  const [model, setModel] = useState("gpt-4o");

  const { object, submit, isLoading, stop, error } = useObject({
    api: "/api/yt-summary/video-tag-object-stream",
    schema: videoScriptTagSchema,
    onFinish: ({ object: finalObject }) => {
      console.log("✅ 비디오 태그 분류 완료:", finalObject);
    },
  });

  const handleSubmit = () => {
    if (!videoId.trim()) return;

    submit({
      videoId: videoId.trim(),
      temperature,
      model,
    });
  };

  const handleExampleSelect = (example: ExampleVideo) => {
    setVideoId(example.videoId);
  };

  const extractVideoId = (input: string): string => {
    // YouTube URL에서 비디오 ID 추출
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) return match[1];
    }

    return input;
  };

  const handleInputChange = (value: string) => {
    const extractedId = extractVideoId(value);
    setVideoId(extractedId);
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-4xl">🎬</span>
          <h1 className="text-3xl font-bold text-gray-900">
            YouTube 비디오 태그 분류 테스트
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          YouTube 비디오 ID를 입력하면 AI가 비디오 스크립트를 분석하여 관련
          태그를 자동으로 분류합니다.
        </p>
      </div>

      {/* API Info */}
      <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📡</span>
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">API 엔드포인트</h3>
            <code className="text-sm bg-white px-3 py-1 rounded border border-blue-300 text-blue-700">
              POST /api/yt-summary/video-tag-object-stream
            </code>
            <p className="text-sm text-gray-600 mt-2">
              이 API는 YouTube 비디오 스크립트를 자동으로 수집하고 AI로 분석하여
              적절한 태그를 분류합니다.
            </p>
          </div>
        </div>
      </div>

      {/* Example Videos */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          💡 예제 비디오 선택
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EXAMPLE_VIDEOS.map((example) => (
            <button
              key={example.videoId}
              type="button"
              onClick={() => handleExampleSelect(example)}
              className={`p-4 border-2 rounded-lg text-left transition-all hover:shadow-md ${
                videoId === example.videoId
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <p className="font-semibold text-gray-900 mb-1">
                {example.title}
              </p>
              <p className="text-xs text-gray-500 font-mono mb-2">
                ID: {example.videoId}
              </p>
              <p className="text-xs text-gray-600">{example.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Input Section */}
      <div className="mb-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            YouTube 비디오 ID 또는 URL
          </label>
          <div className="flex gap-3">
            <input
              type="text"
              value={videoId}
              onChange={(e) => handleInputChange(e.target.value)}
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="예: dQw4w9WgXcQ 또는 https://youtube.com/watch?v=dQw4w9WgXcQ"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            ✨ YouTube URL 전체 또는 11자리 비디오 ID를 입력하세요
          </p>
        </div>

        {/* Advanced Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temperature: {temperature}
            </label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-xs text-gray-500 mt-1">
              낮을수록 일관적, 높을수록 창의적
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              모델 선택
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="gpt-4o">GPT-4o (권장)</option>
              <option value="gpt-4o-mini">GPT-4o Mini (빠름)</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading || !videoId.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors shadow-md hover:shadow-lg"
          >
            {isLoading ? "🔄 분석 중..." : "🚀 태그 분류 시작"}
          </button>

          {isLoading && (
            <button
              type="button"
              onClick={stop}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-md"
            >
              ⏹ 중지
            </button>
          )}
        </div>
      </div>

      {/* Available Tags Info */}
      <div className="mb-6 p-5 bg-gray-50 rounded-lg border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          🏷️ 사용 가능한 태그 목록 (카테고리별)
        </h3>
        <div className="space-y-4">
          {Object.entries(TAG_CATEGORIES).map(([category, tags]) => (
            <div key={category}>
              <p className="text-xs font-semibold text-gray-600 mb-2">
                {category}
              </p>
              <div className="flex flex-wrap gap-2">
                {tags.map((tagKey) => (
                  <span
                    key={tagKey}
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${TAG_INFO[tagKey].color}`}
                  >
                    {TAG_INFO[tagKey].label}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-6 p-5 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            <div>
              <p className="text-blue-800 font-medium">
                AI가 비디오를 분석하고 있습니다...
              </p>
              <p className="text-blue-600 text-sm mt-1">
                YouTube 스크립트 수집 → 내용 분석 → 태그 분류
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-6 p-5 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="text-red-800 font-medium">오류가 발생했습니다</p>
              <p className="text-red-600 text-sm mt-1">{error.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Result Display */}
      {object && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-lg">
          {/* Summary Section */}
          {object.summary && (
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-cyan-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <span>📝</span>
                <span>비디오 요약</span>
              </h3>
              <p className="text-gray-700 leading-relaxed">{object.summary}</p>
            </div>
          )}

          {/* Main Category */}
          {object.mainCategory && (
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                주요 카테고리
              </h3>
              <span className="inline-block px-4 py-2 bg-purple-100 text-purple-800 rounded-lg font-medium">
                {object.mainCategory}
              </span>
            </div>
          )}

          {/* Selected Tags */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>✨</span>
              <span>
                선택된 태그{" "}
                {object.selectedTags && `(${object.selectedTags.length}개)`}
              </span>
            </h3>

            <div className="space-y-4">
              {object.selectedTags && object.selectedTags.length > 0 ? (
                object.selectedTags.map((item: any, index: number) => {
                  const tagInfo = TAG_INFO[item.tag];
                  return (
                    <div
                      key={`tag-${index}`}
                      className="border-2 border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow bg-gradient-to-r from-white to-gray-50"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border-2 ${tagInfo?.color || "bg-gray-100 text-gray-800"} shadow-sm`}
                        >
                          <span className="text-lg">✓</span>
                          {tagInfo?.label || item.tag}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600 font-medium">
                            신뢰도:
                          </span>
                          <div className="relative w-28 h-7 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                            <div
                              className="absolute h-full bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 transition-all duration-700"
                              style={{ width: `${item.confidence || 0}%` }}
                            />
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-900">
                              {item.confidence || 0}%
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pl-3 border-l-4 border-blue-300">
                        <p className="text-xs font-semibold text-gray-600 mb-1">
                          선택 이유:
                        </p>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {item.reason || "분석 중..."}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <div className="animate-pulse">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-gray-400 text-2xl">🔍</span>
                    </div>
                    <p className="text-gray-400 italic">
                      태그를 분석하는 중입니다...
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* JSON Output */}
          {object.selectedTags && object.selectedTags.length > 0 && (
            <div className="p-6 border-t border-gray-200 bg-gray-900 rounded-b-lg">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <span>📊</span>
                <span>JSON 결과</span>
              </h3>
              <pre className="text-xs text-gray-300 overflow-x-auto p-4 bg-gray-800 rounded">
                {JSON.stringify(object, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!object && !isLoading && !error && (
        <div className="text-center py-16 bg-gradient-to-b from-gray-50 to-white rounded-lg border-2 border-dashed border-gray-300">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-blue-600 text-4xl">🎬</span>
          </div>
          <p className="text-gray-600 text-lg font-medium">
            아직 분석된 결과가 없습니다
          </p>
          <p className="text-gray-400 text-sm mt-2">
            위에서 YouTube 비디오 ID를 입력하고 분석을 시작해보세요
          </p>
        </div>
      )}

      {/* Code Example */}
      <div className="mt-8 p-6 bg-gray-900 rounded-lg">
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
          <span>💻</span>
          <span>코드 예제</span>
        </h3>
        <pre className="text-sm text-gray-300 overflow-x-auto">
          <code>{`// Client-side: React Component
import { experimental_useObject as useObject } from "@ai-sdk/react";

const { object, submit, isLoading } = useObject({
  api: "/api/yt-summary/video-tag-object-stream",
  schema: videoScriptTagSchema,
});

// 비디오 태그 분류 시작
submit({
  videoId: "dQw4w9WgXcQ",
  temperature: 0.3,
  model: "gpt-4o"
});

// Server-side: API Route
import { streamObject } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { videoId, temperature, model } = await req.json();
  
  // YouTube 스크립트 수집
  const collectionYT = await collectAndSave(videoId);
  
  // AI로 태그 분류
  const result = streamObject({
    model: openai(model),
    schema: videoScriptTagSchema,
    prompt: \`스크립트: \${collectionYT.text_only_ko}\`,
    temperature,
  });
  
  return result.toTextStreamResponse();
}`}</code>
        </pre>
      </div>

      {/* Technical Info */}
      <div className="mt-6 p-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          ⚙️ 기술 상세
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">처리 과정</h4>
            <ol className="space-y-1 text-gray-600 list-decimal list-inside">
              <li>YouTube 비디오 ID로 스크립트 수집</li>
              <li>Zod 스키마 기반 타입 검증</li>
              <li>OpenAI GPT로 태그 분류</li>
              <li>실시간 스트리밍으로 결과 전송</li>
            </ol>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">주요 기능</h4>
            <ul className="space-y-1 text-gray-600 list-disc list-inside">
              <li>최대 3개 태그 자동 선택</li>
              <li>각 태그별 신뢰도 점수 제공</li>
              <li>선택 이유 설명 생성</li>
              <li>비디오 요약 및 카테고리 분류</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
