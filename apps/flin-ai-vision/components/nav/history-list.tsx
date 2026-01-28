"use client";

import { useQuerySummaryHistoryInfinite } from "@/lib/react-query/use-queries";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { SummaryHistoryEntity } from "@/lib/supabase/types/entity";
import { useRouter } from "next/navigation";
import { SidebarGroupLabel } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Loader from "@/components/ui/loader";
import { debounce } from "../utils/debonuce";

const PAGE_SIZE = 20;

function HistoryList() {
  const router = useRouter();
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useQuerySummaryHistoryInfinite({ pageSize: PAGE_SIZE });

  // debounce 함수를 useRef로 관리하여 안정적인 참조 유지
  const debouncedFetchNextPageRef = useRef(
    debounce(() => {
      fetchNextPage();
    }, 300)
  );

  // Intersection Observer를 사용한 자동 스크롤 로딩
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = observerTarget.current;
    if (!target) return;

    const debouncedFn = debouncedFetchNextPageRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        // 마지막 요소가 화면에 보이고, 다음 페이지가 있고, 로딩 중이 아닐 때
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          debouncedFn();
        }
      },
      {
        threshold: 0.1, // 10%만 보여도 트리거
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
      // 컴포넌트 언마운트 시 debounce 취소
      debouncedFn.cancel();
    };
  }, [hasNextPage, isFetchingNextPage]);

  // 모든 페이지의 데이터를 하나의 배열로 합침 (메모이제이션)
  const summaryHistoryList = useMemo(() => {
    return data?.pages?.flatMap((page) => page.data ?? []) ?? [];
  }, [data?.pages]);

  const pushVideoSummary = useCallback(
    (item: SummaryHistoryEntity) => {
      router.push(`/summary/video/${item.video_id}`);
    },
    [router]
  );

  // 빈 배열 체크 개선
  if (!summaryHistoryList || summaryHistoryList.length === 0) {
    return null;
  }

  return (
    <>
      <SidebarGroupLabel className="px-[20px]">최근 요약</SidebarGroupLabel>
      <ScrollArea className="w-full mt-1">
        {summaryHistoryList.map((item) => (
          <div key={item.id} className="group">
            <Button
              variant="ghost"
              className="p-0 w-full px-3 justify-start cursor-pointer hover:bg-[#e4e4e4] rounded"
              onClick={() => pushVideoSummary(item)}
            >
              <span className="truncate max-w-[200px]">{item.title}</span>
            </Button>
          </div>
        ))}
        {/* Intersection Observer 타겟 */}
        <div ref={observerTarget} className="h-4" />
        {/* 추가 페이지 로딩 표시 */}
        {isFetchingNextPage && <Loader size={4} />}
      </ScrollArea>
    </>
  );
}

export default HistoryList;
