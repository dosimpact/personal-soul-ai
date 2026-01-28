import { useSuspenseQuery, useInfiniteQuery } from "@tanstack/react-query";

// summary history pagination query
export const useQuerySummaryHistoryPagination = ({
  page,
  pageSize,
}: {
  page: number;
  pageSize: number;
}) => {
  const query = useSuspenseQuery({
    queryKey: ["summary-history", page, pageSize],
    queryFn: async () => {
      const response = await fetch(
        `/api/summary-history?page=${page}&pageSize=${pageSize}`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch summary history: ${response.statusText}`
        );
      }

      const result = await response.json();
      return {
        data: result.data,
        pagination: result.pagination,
      };
    },
  });

  return query;
};

export const getNextPageParamForSummaryHistory = (response: {
  pagination?: { page?: number; totalPages?: number };
}) => {
  const { page, totalPages } = response?.pagination ?? {};

  if (typeof page !== "number" || typeof totalPages !== "number") {
    return undefined;
  }

  return page < totalPages ? page + 1 : undefined;
};

// summary history infinite query
export const useQuerySummaryHistoryInfinite = ({
  pageSize = 10,
}: {
  pageSize?: number;
}) => {
  const query = useInfiniteQuery({
    queryKey: ["summary-history", "infinite", pageSize],
    queryFn: async ({ pageParam }) => {
      const response = await fetch(
        `/api/summary-history?page=${pageParam}&pageSize=${pageSize}`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch summary history: ${response.statusText}`
        );
      }

      return await response.json();
    },
    initialPageParam: 1,
    getNextPageParam: (response) => {
      return getNextPageParamForSummaryHistory(response);
    },
  });

  return query;
};
