"use client";

import Link from "next/link";

interface ExampleCard {
  title: string;
  description: string;
  href: string;
  icon: string;
  color: string;
  features: string[];
}

const EXAMPLES: ExampleCard[] = [
  {
    title: "YouTube 비디오 태그 분류 🆕",
    description:
      "실제 YouTube 비디오 ID를 입력하여 AI가 자동으로 스크립트를 분석하고 관련 태그를 분류합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/video-tag-test",
    icon: "🎬",
    color: "red",
    features: [
      "YouTube 스크립트 자동 수집",
      "AI 기반 태그 자동 분류",
      "신뢰도 점수 및 선택 이유 제공",
    ],
  },
  {
    title: "Object Mode",
    description:
      "단일 구조화된 객체를 스트리밍합니다. 레시피, 프로필, 설정 등 복잡한 객체 생성에 적합합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/object-mode",
    icon: "📦",
    color: "blue",
    features: [
      "타입 안전한 객체 생성",
      "Zod 스키마 검증",
      "partialObjectStream으로 실시간 업데이트",
    ],
  },
  {
    title: "Array Mode",
    description:
      "구조화된 객체 배열을 스트리밍합니다. 리스트, 컬렉션, 다중 항목 생성에 적합합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/array-mode",
    icon: "📚",
    color: "purple",
    features: [
      "elementStream으로 완성된 요소 접근",
      "배열 항목 순차 생성",
      "각 요소 스키마 검증",
    ],
  },
  {
    title: "No-Schema Mode",
    description:
      "스키마 없이 자유로운 형식의 JSON을 생성합니다. 유연한 데이터 구조가 필요할 때 사용합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/no-schema-mode",
    icon: "🎨",
    color: "emerald",
    features: [
      "스키마 정의 불필요",
      "LLM이 구조 자유 결정",
      "빠른 프로토타이핑",
    ],
  },
  {
    title: "Enum Mode",
    description:
      "미리 정의된 값들 중 하나를 선택합니다. 분류, 카테고리 선택, 감정 분석 등에 유용합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/enum-mode",
    icon: "🎯",
    color: "orange",
    features: ["정해진 값만 선택", "분류 작업에 최적화", "타입 안전성 보장"],
  },
  {
    title: "System Prompt",
    description:
      "System prompt를 사용하여 AI의 페르소나와 행동 방식을 제어합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/system-prompt",
    icon: "🎭",
    color: "indigo",
    features: ["AI 페르소나 설정", "톤과 스타일 제어", "동일 요청 다른 결과"],
  },
  {
    title: "Advanced Settings",
    description:
      "temperature, maxTokens, topP 등 고급 파라미터로 생성 결과를 세밀하게 조정합니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/advanced-settings",
    icon: "⚙️",
    color: "violet",
    features: ["Temperature 조절", "토큰 수 제한", "샘플링 파라미터 제어"],
  },
  {
    title: "Multi-Select Mode",
    description:
      "Array of Enums를 사용하여 미리 정의된 값들 중 여러 개를 선택합니다. 다중 태깅과 멀티 레이블 분류에 최적화되어 있습니다.",
    href: "/ui-show-case/ai-sdk/video-tag-object-stream/multi-select-mode",
    icon: "🏷️",
    color: "cyan",
    features: ["여러 enum 값 선택", "다중 카테고리 분류", "신뢰도 점수 포함"],
  },
];

const colorClasses: Record<
  string,
  { border: string; bg: string; text: string; hover: string }
> = {
  red: {
    border: "border-red-200",
    bg: "bg-red-50",
    text: "text-red-700",
    hover: "hover:border-red-400",
  },
  blue: {
    border: "border-blue-200",
    bg: "bg-blue-50",
    text: "text-blue-700",
    hover: "hover:border-blue-400",
  },
  purple: {
    border: "border-purple-200",
    bg: "bg-purple-50",
    text: "text-purple-700",
    hover: "hover:border-purple-400",
  },
  emerald: {
    border: "border-emerald-200",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    hover: "hover:border-emerald-400",
  },
  orange: {
    border: "border-orange-200",
    bg: "bg-orange-50",
    text: "text-orange-700",
    hover: "hover:border-orange-400",
  },
  indigo: {
    border: "border-indigo-200",
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    hover: "hover:border-indigo-400",
  },
  violet: {
    border: "border-violet-200",
    bg: "bg-violet-50",
    text: "text-violet-700",
    hover: "hover:border-violet-400",
  },
  cyan: {
    border: "border-cyan-200",
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    hover: "hover:border-cyan-400",
  },
};

export default function VideoTagObjectStreamPage() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-900">
          streamObject API Examples
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Vercel AI SDK의 streamObject API를 사용한 다양한 예제들입니다.
          구조화된 데이터를 실시간으로 스트리밍하여 생성할 수 있습니다.
        </p>
      </div>

      {/* Info Box */}
      <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          📖 streamObject API란?
        </h2>
        <p className="text-gray-700 mb-3">
          streamObject는 LLM을 사용하여 타입 안전하고 구조화된 객체를 스트리밍
          방식으로 생성하는 API입니다. 정보 추출, 합성 데이터 생성, 분류 작업
          등에 적합합니다.
        </p>
        <div className="flex gap-4 text-sm">
          <a
            href="https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-object"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 font-medium underline"
          >
            📚 공식 문서
          </a>
          <span className="text-gray-400">|</span>
          <span className="text-gray-600">
            API:{" "}
            <code className="bg-white px-2 py-1 rounded">
              /api/experiments/stream-object
            </code>
          </span>
        </div>
      </div>

      {/* Real Use Case Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          🎯 실제 사용 예제
        </h2>
        <div className="grid grid-cols-1 gap-6">
          {EXAMPLES.slice(0, 1).map((example) => {
            const colors = colorClasses[example.color];
            return (
              <Link
                key={example.title}
                href={example.href}
                className={`block p-6 border-2 ${colors.border} ${colors.hover} rounded-lg transition-all hover:shadow-lg`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`text-4xl ${colors.bg} p-3 rounded-lg`}>
                    {example.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {example.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {example.description}
                    </p>
                    <ul className="space-y-1">
                      {example.features.map((feature) => (
                        <li
                          key={feature}
                          className={`text-sm ${colors.text} flex items-start`}
                        >
                          <span className="mr-2">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Basic Examples Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">기본 모드</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXAMPLES.slice(1, 5).map((example) => {
            const colors = colorClasses[example.color];
            return (
              <Link
                key={example.title}
                href={example.href}
                className={`block p-6 border-2 ${colors.border} ${colors.hover} rounded-lg transition-all hover:shadow-lg`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`text-4xl ${colors.bg} p-3 rounded-lg`}>
                    {example.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {example.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {example.description}
                    </p>
                    <ul className="space-y-1">
                      {example.features.map((feature) => (
                        <li
                          key={feature}
                          className={`text-sm ${colors.text} flex items-start`}
                        >
                          <span className="mr-2">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Advanced Examples Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">고급 기능</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXAMPLES.slice(5).map((example) => {
            const colors = colorClasses[example.color];
            return (
              <Link
                key={example.title}
                href={example.href}
                className={`block p-6 border-2 ${colors.border} ${colors.hover} rounded-lg transition-all hover:shadow-lg`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`text-4xl ${colors.bg} p-3 rounded-lg`}>
                    {example.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {example.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {example.description}
                    </p>
                    <ul className="space-y-1">
                      {example.features.map((feature) => (
                        <li
                          key={feature}
                          className={`text-sm ${colors.text} flex items-start`}
                        >
                          <span className="mr-2">•</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Technical Details */}
      <div className="mt-12 p-6 bg-gray-900 rounded-lg text-white">
        <h2 className="text-xl font-semibold mb-4">⚙️ 기술 스택</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-semibold text-gray-300 mb-2">Backend</h3>
            <ul className="space-y-1 text-gray-400">
              <li>• Vercel AI SDK (streamObject)</li>
              <li>• OpenAI GPT-4o</li>
              <li>• Zod 스키마 검증</li>
              <li>• Next.js API Routes</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-300 mb-2">Frontend</h3>
            <ul className="space-y-1 text-gray-400">
              <li>• React + TypeScript</li>
              <li>• @ai-sdk/react (useObject hook)</li>
              <li>• Tailwind CSS</li>
              <li>• Real-time streaming UI</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Use Cases */}
      <div className="mt-8 p-6 bg-white border border-gray-200 rounded-lg">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          💡 활용 사례
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">정보 추출</h3>
            <p className="text-sm text-gray-600">
              텍스트에서 구조화된 정보를 추출하여 데이터베이스에 저장
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">콘텐츠 생성</h3>
            <p className="text-sm text-gray-600">
              레시피, 튜토리얼, 가이드 등 구조화된 콘텐츠 자동 생성
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">분류 및 태깅</h3>
            <p className="text-sm text-gray-600">
              비디오, 문서 등을 자동으로 분류하고 태그 생성
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
