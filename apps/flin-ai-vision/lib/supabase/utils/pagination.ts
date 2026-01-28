const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;

// supabase range(0,1)의 경우 0부터 1까지 조회하는해서 2개가 반환돤다.
export const getRangeFromPagination = ({
  page = DEFAULT_PAGE,
  pageSize = DEFAULT_PAGE_SIZE,
}: {
  page?: number;
  pageSize?: number;
}) => {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return { from, to };
};
