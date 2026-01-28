import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { withLogger } from "@/lib/logger/server-side";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { getRangeFromPagination } from "@/lib/supabase/utils/pagination";

export const dynamic = "force-dynamic";

// summary history pagination query
// - pagination query
export async function GET(request: NextRequest) {
  return withLogger(async () => {
    const { searchParams } = new URL(request.url);
    const page = Number.parseInt(searchParams.get("page") || "1", 10);
    const pageSize = Number.parseInt(searchParams.get("pageSize") || "10", 10);

    // 유효성 검사
    if (Number.isNaN(page) || page < 1) {
      return NextResponse.json(
        { error: "Invalid page parameter. Page must be a positive integer." },
        { status: 400 }
      );
    }

    if (Number.isNaN(pageSize) || pageSize < 1) {
      return NextResponse.json(
        {
          error:
            "Invalid pageSize parameter. PageSize must be a positive integer.",
        },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();

    const { from, to } = getRangeFromPagination({ page, pageSize });

    const { data, count, error } = await supabase
      .from("summary_history")
      .select("*", { count: "exact" })
      .order("updated_at", { ascending: false })
      .range(from, to);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      data: data ?? [],
      pagination: {
        page,
        pageSize,
        totalCount: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / pageSize),
      },
    });
  }, "getSummaryHistoryPagination")();
}
