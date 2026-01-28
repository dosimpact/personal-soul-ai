"use client";

import { notificationSchema } from "@/app/api/experiments/stream-object/schema";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import z from "zod";

export default function Page() {
  const { object, submit, isLoading, stop } = useObject({
    api: "/api/experiments/stream-object",
    schema: z.array(notificationSchema),
  });

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">AI 알림 생성기</h1>

      <div className="mb-6">
        <button
          type="button"
          onClick={() => submit("Messages during finals week.")}
          disabled={isLoading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
        >
          {isLoading ? "생성 중..." : "알림 생성하기"}
        </button>
      </div>

      {isLoading && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />
              <span className="text-blue-800 font-medium">
                AI가 알림을 생성하고 있습니다...
              </span>
            </div>
            <button
              type="button"
              onClick={() => stop()}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
            >
              중지
            </button>
          </div>
        </div>
      )}

      {object && object.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            생성된 알림
          </h2>
          {object.map((notification, index) => (
            <div
              key={`notification-${index}-${notification?.name || index}`}
              className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-semibold text-lg">
                    {index + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-lg mb-1">
                    {notification?.name || "이름 없음"}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {notification?.message || "메시지 없음"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {object && object.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">📝</span>
          </div>
          <p className="text-gray-500 text-lg">아직 생성된 알림이 없습니다.</p>
          <p className="text-gray-400 text-sm mt-1">
            위의 버튼을 클릭하여 알림을 생성해보세요.
          </p>
        </div>
      )}
    </div>
  );
}
