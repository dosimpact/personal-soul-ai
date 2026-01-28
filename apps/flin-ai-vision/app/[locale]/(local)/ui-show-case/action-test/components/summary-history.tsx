"use client";

import {
  getSummaryHistoryPagination,
  upsertSummaryHistory,
} from "@/actions/flin-ai-supabase/summary-history.action";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { useQuerySummaryHistoryInfinite } from "@/lib/react-query/use-queries";

// 예제 useSuspenseInfiniteQuery 사용
// - 마지막 페이지 요소를 어떻게 관찰할지 useObserver 사용
export function SummaryHistoryInfinitePaginationQuery() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useQuerySummaryHistoryInfinite({ pageSize: 10 });

  // Intersection Observer를 사용한 자동 스크롤 로딩
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = observerTarget.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // 마지막 요소가 화면에 보이고, 다음 페이지가 있고, 로딩 중이 아닐 때
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      {
        threshold: 0.1, // 10%만 보여도 트리거
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // 모든 페이지의 데이터를 하나의 배열로 합침
  const allItems = data?.pages?.flatMap((page) => page.data || []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">
        Summary History Infinite Pagination
      </h1>

      <div className="space-y-2">
        {allItems.map((item, index) => (
          <div key={item.id} className="p-4 border rounded-lg hover:bg-gray-50">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">#{index + 1}</span>
              <h3 className="font-medium">{item.title}</h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Video ID: {item.video_id}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Created: {new Date(item.created_at).toLocaleString("ko-KR")}
            </p>
          </div>
        ))}
      </div>

      {/* Intersection Observer 타겟 */}
      <div ref={observerTarget} className="h-10" />

      {/* 추가 페이지 로딩 표시 */}
      {isFetchingNextPage && (
        <div className="text-center py-4">
          <div className="inline-flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span>다음 페이지 로딩 중...</span>
          </div>
        </div>
      )}

      {/* 더 이상 불러올 페이지가 없을 때 */}
      {!hasNextPage && allItems.length > 0 && (
        <div className="text-center py-4 text-gray-500">
          모든 데이터를 불러왔습니다.
        </div>
      )}

      {/* 페이지 정보 표시 */}
      <div className="text-sm text-gray-600 text-center">
        총 {data?.pages[0]?.pagination.totalCount || 0}개 중 {allItems.length}개
        표시
      </div>

      {/* 수동 로드 버튼 (옵션) */}
      {hasNextPage && !isFetchingNextPage && (
        <div className="text-center">
          <Button onClick={() => fetchNextPage()} variant="outline">
            더 보기
          </Button>
        </div>
      )}
    </div>
  );
}

// 예제 action + react-query 사용
export function SummaryHistoryQuery() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["summary-history"],
    queryFn: () => getSummaryHistoryPagination({ page: 2, pageSize: 10 }),
  });

  const onCreateSummaryHistory = useCallback(async () => {
    await upsertSummaryHistory({
      summaryHistory: {
        video_id: "yOXozqzLLhQ",
        title: "테스트 제목1",
      },
    });
  }, []);

  const onUpdateSummaryHistory = useCallback(async () => {
    await upsertSummaryHistory({
      summaryHistory: {
        video_id: "1234567890",
        title: "테스트 제목3",
      },
    });
  }, []);

  return (
    <div>
      <h1>Summary History</h1>
      <Button type="button" onClick={onCreateSummaryHistory}>
        Create Summary History
      </Button>
      <Button type="button" onClick={onUpdateSummaryHistory}>
        Update Summary History
      </Button>

      {isLoading && <div>Loading...</div>}
      {error && <div>Error: {error.message}</div>}
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
