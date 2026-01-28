"use client";

import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { SidebarGroup } from "@/components/ui/sidebar";

import dynamic from "next/dynamic";
import { FetchErrorBoundaryWithRetry } from "@/components/elements/fetch-error";

// next의 dynamic + import 는 suspense가 포함된 기능이다.
const HistoryList = dynamic(() => import("./history-list"), {
  ssr: false,
  // loading: () => <Loader color="#7333E0" size={5} className="w-[20px]" />,
});

export function HistoryLoader() {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <SidebarGroup className="group-data-[collapsible=icon]:hidden static h-full ">
          <FetchErrorBoundaryWithRetry onRetry={reset}>
            <HistoryList />
          </FetchErrorBoundaryWithRetry>
        </SidebarGroup>
      )}
    </QueryErrorResetBoundary>
  );
}
