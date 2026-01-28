import { notFound } from "next/navigation";

async function UIShowCaseLayout({ children }: { children: React.ReactNode }) {
  // 로컬 테스트 환경 process.env 가 local인 경우에만 통과하도록 변경
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <>
      <h2 className="p-4 text-2xl font-bold">UI Show Case Page</h2>
      {children}
    </>
  );
}

export default UIShowCaseLayout;
