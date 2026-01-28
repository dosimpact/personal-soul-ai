"use client";

import React from "react";
import { ImpressionLogger, ClickLogger, CombinedLogger } from "./logger-hoc";

/**
 * Logger 컴포넌트 사용 예시
 */
export const ExampleUsage: React.FC = () => {
  return (
    <div className="space-y-8 p-4">
      <h1 className="text-2xl font-bold">Logger 컴포넌트 사용 예시</h1>

      {/* 1. ImpressionLogger 사용 예시 */}
      <section>
        <h2 className="text-xl font-semibold mb-4">1. Impression Logger</h2>
        <ImpressionLogger
          eventName="product_card_view"
          eventOptions={{
            product_id: "12345",
            category: "electronics",
            position: "featured",
          }}
          className="p-4 border border-gray-300 rounded-lg"
        >
          <div className="text-center">
            <h3 className="font-bold">상품 카드</h3>
            <p>
              이 카드가 화면에 50% 이상 보이면 impression 이벤트가 발생합니다
            </p>
          </div>
        </ImpressionLogger>
      </section>

      {/* 2. ClickLogger 사용 예시 */}
      <section>
        <h2 className="text-xl font-semibold mb-4">2. Click Logger</h2>
        <ClickLogger
          eventName="banner_click"
          eventOptions={{
            banner_id: "main_banner_01",
            campaign: "summer_sale",
          }}
          className="p-4 border border-blue-300 rounded-lg cursor-pointer hover:bg-blue-50"
        >
          <div className="text-center">
            <h3 className="font-bold text-blue-600">클릭 가능한 배너</h3>
            <p>이 영역을 클릭하면 click 이벤트가 발생합니다</p>
            <button className="mt-2 px-4 py-2 bg-blue-500 text-white rounded">
              Click Me!
            </button>
          </div>
        </ClickLogger>
      </section>

      {/* 3. CombinedLogger 사용 예시 */}
      <section>
        <h2 className="text-xl font-semibold mb-4">3. Combined Logger</h2>
        <CombinedLogger
          impressionEventName="feature_section_view"
          clickEventName="feature_section_click"
          impressionOptions={{
            section_id: "features",
            page: "landing",
          }}
          clickOptions={{
            section_id: "features",
            action: "explore",
          }}
          className="p-6 border border-green-300 rounded-lg cursor-pointer hover:bg-green-50"
        >
          <div className="text-center">
            <h3 className="font-bold text-green-600">기능 소개 섹션</h3>
            <p>
              화면에 보이면 impression, 클릭하면 click 이벤트가 각각 발생합니다
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-2 bg-white rounded shadow">기능 1</div>
              <div className="p-2 bg-white rounded shadow">기능 2</div>
            </div>
          </div>
        </CombinedLogger>
      </section>

      {/* 4. 중첩된 사용 예시 */}
      <section>
        <h2 className="text-xl font-semibold mb-4">4. 중첩 사용 예시</h2>
        <ImpressionLogger
          eventName="product_list_view"
          eventOptions={{ section: "recommended" }}
          className="space-y-4"
        >
          <h3 className="font-bold">추천 상품 목록</h3>

          {[1, 2, 3].map((productId) => (
            <ClickLogger
              key={productId}
              eventName="product_item_click"
              eventOptions={{
                product_id: productId,
                list_position: productId - 1,
                list_name: "recommended",
              }}
              className="p-3 border rounded cursor-pointer hover:bg-gray-50"
            >
              <div className="flex justify-between items-center">
                <span>상품 {productId}</span>
                <button className="px-3 py-1 bg-gray-200 rounded text-sm">
                  상세보기
                </button>
              </div>
            </ClickLogger>
          ))}
        </ImpressionLogger>
      </section>
    </div>
  );
};
