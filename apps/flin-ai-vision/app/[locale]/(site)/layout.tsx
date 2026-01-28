import { getSummaryHistoryPagination } from "@/actions/flin-ai-supabase/summary-history.action";
import { AppSidebar } from "@/components/app-sidebar";
import { HeaderWithAuth } from "@/components/layouts/HeaderWithAuth";
import { TesterBanner } from "@/components/layouts/TesterBanner";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { logger } from "@/lib/logger/server-side/logger";
import { getQueryClient } from "@/lib/react-query/get-query-client";
import { getNextPageParamForSummaryHistory } from "@/lib/react-query/use-queries";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { cookies } from "next/headers";

const PAGE_SIZE = 20;

async function Layout({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  try {
    await queryClient.fetchInfiniteQuery({
      queryKey: ["summary-history", "infinite", PAGE_SIZE],
      queryFn: ({ pageParam }) =>
        getSummaryHistoryPagination({ page: pageParam, pageSize: PAGE_SIZE }),
      initialPageParam: 1,
      getNextPageParam: (response) => {
        return getNextPageParamForSummaryHistory(response);
      },
    });
  } catch (error) {
    logger.error("데이터 fetch 실패", error, {
      queryKey: ["summary-history", "infinite", PAGE_SIZE],
    });
  }

  // Read sidebar state from cookie on server
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="h-dvh flex flex-col ">
        <TesterBanner />
        <div className="flex-shrink-0 h-[72px]">
          <HeaderWithAuth />
        </div>
        <SidebarProvider
          className="flex-1 min-h-[calc(100dvh-72px)]"
          defaultOpen={defaultOpen}
        >
          <AppSidebar />
          <SidebarInset>
            {/* layout container */}
            <div className="h-full overflow-y-auto">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </HydrationBoundary>
  );
}

export default Layout;
