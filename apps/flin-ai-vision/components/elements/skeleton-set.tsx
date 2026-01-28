import { Skeleton } from "../ui/skeleton";

export function SkeletonH1() {
  return <Skeleton className="h-[40px] w-full bg-slate-200" />;
}

export function SkeletonTags() {
  return (
    <span className="inline-flex gap-1">
      <Skeleton className="h-[20px] w-[80px] bg-slate-200" />
      <Skeleton className="h-[20px] w-[80px] bg-slate-200" />
      <Skeleton className="h-[20px] w-[80px] bg-slate-200" />
      <Skeleton className="h-[20px] w-[80px] bg-slate-200" />
    </span>
  );
}

export function SkeletonSummary3Line() {
  return (
    <section className="p-[24px] w-full bg-flin2-primary border border-flin2-border rounded-[12px]">
      {/* 제목 */}
      <Skeleton className="h-[24px] w-[120px] bg-slate-200 mb-2" />

      {/* 구분선 */}
      <div className="h-[1px] bg-flin2-border my-2" />

      {/* 내용 영역 */}
      <div className="max-w-6xl mx-auto p-1 w-full space-y-3">
        {/* 리스트 아이템들 */}
        <div className="flex items-start gap-2">
          <Skeleton className="h-[20px] w-[20px] bg-slate-200 rounded-full mt-1 flex-shrink-0" />
          <Skeleton className="h-[20px] w-full bg-slate-200" />
        </div>
        <div className="flex items-start gap-2">
          <Skeleton className="h-[20px] w-[20px] bg-slate-200 rounded-full mt-1 flex-shrink-0" />
          <Skeleton className="h-[20px] w-[90%] bg-slate-200" />
        </div>
        <div className="flex items-start gap-2">
          <Skeleton className="h-[20px] w-[20px] bg-slate-200 rounded-full mt-1 flex-shrink-0" />
          <Skeleton className="h-[20px] w-[85%] bg-slate-200" />
        </div>
        <div className="flex items-start gap-2">
          <Skeleton className="h-[20px] w-[20px] bg-slate-200 rounded-full mt-1 flex-shrink-0" />
          <Skeleton className="h-[20px] w-[75%] bg-slate-200" />
        </div>
      </div>
    </section>
  );
}

export function SkeletonSummaryArticle() {
  return (
    <div className="min-h-screen leading-[1.5]">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 제목 */}
        <Skeleton className="h-[32px] w-[60%] bg-slate-200" />

        {/* 문단들 */}
        <div className="space-y-4">
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-[95%] bg-slate-200" />
        </div>

        {/* 소제목 */}
        <Skeleton className="h-[28px] w-[50%] bg-slate-200 mt-8" />

        {/* 문단들 */}
        <div className="space-y-4">
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-[90%] bg-slate-200" />
        </div>

        {/* 소제목 */}
        <Skeleton className="h-[28px] w-[45%] bg-slate-200 mt-8" />

        {/* 문단들 */}
        <div className="space-y-4">
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-full bg-slate-200" />
          <Skeleton className="h-[20px] w-[85%] bg-slate-200" />
        </div>

        {/* 리스트 */}
        <div className="space-y-3 ml-4 mt-6">
          <Skeleton className="h-[20px] w-[80%] bg-slate-200" />
          <Skeleton className="h-[20px] w-[75%] bg-slate-200" />
          <Skeleton className="h-[20px] w-[70%] bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonSummaryQnA() {
  return (
    <section>
      <div className="max-w-4xl space-y-8">
        {/* Q&A 항목들 */}
        {[1, 2].map((index) => (
          <div key={index} className="space-y-4">
            {/* 질문 (h2) */}
            <Skeleton className="h-[28px] w-[70%] bg-slate-200" />

            {/* 답변 (p with border-left) */}
            <div className="ml-[12px] pl-[27px] border-l-2 border-flin2-border space-y-3">
              <Skeleton className="h-[20px] w-full bg-slate-200" />
              <Skeleton className="h-[20px] w-full bg-slate-200" />
              <Skeleton className="h-[20px] w-[90%] bg-slate-200" />
            </div>
          </div>
        ))}

        {/* 추가 Q&A 항목 */}
        <div className="space-y-4">
          <Skeleton className="h-[28px] w-[65%] bg-slate-200" />
          <div className="ml-[12px] pl-[27px] border-l-2 border-flin2-border space-y-3">
            <Skeleton className="h-[20px] w-full bg-slate-200" />
            <Skeleton className="h-[20px] w-[85%] bg-slate-200" />
          </div>
        </div>
      </div>
    </section>
  );
}
