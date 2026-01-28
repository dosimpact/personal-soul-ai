"use client";
import { AuthModal } from "@/app/[locale]/(local)/ui-show-case/auth/components/auth-modal";
import { notFound } from "next/navigation";
import AnonymousAuth from "./components/anonymous-auth";

// 익명 로그인 테스트 페이지
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      {/* 로그인 모달창 테스트 */}
      <AuthModal />
      {/* 익명 로그인 */}
      <AnonymousAuth />
    </div>
  );
}
