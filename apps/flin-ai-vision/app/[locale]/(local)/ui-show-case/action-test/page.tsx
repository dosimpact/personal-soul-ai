import { Suspense } from "react";
import {
  SummaryHistoryQuery,
  SummaryHistoryInfinitePaginationQuery,
} from "./components/summary-history";

function Page() {
  return (
    <div className="container mx-auto py-8 space-y-12">
      <h1 className="text-3xl font-bold">Action Test</h1>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">1. 기본 Query 예제</h2>
        <SummaryHistoryQuery />
      </div>

      <hr className="my-8" />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">
          2. Infinite Scroll 예제 (useSuspenseInfiniteQuery)
        </h2>
        <Suspense
          fallback={
            <div className="text-center py-8">
              <div className="inline-flex items-center gap-2">
                <div className="w-6 h-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-lg">초기 데이터 로딩 중...</span>
              </div>
            </div>
          }
        >
          <SummaryHistoryInfinitePaginationQuery />
        </Suspense>
      </div>
    </div>
  );
}

export default Page;
