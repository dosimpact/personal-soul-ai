"use client";
import { Button } from "@/components/ui/button";
import { useAnonymousAuth } from "@/app/[locale]/(local)/ui-show-case/auth/components/useAnonymousAuth";

// 익명 로그인 테스트 페이지
export default function AnonymousAuth() {
  const { signInAnonymously } = useAnonymousAuth();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <Button
        onClick={async () => {
          await signInAnonymously();
        }}
      >
        익명 로그인
      </Button>
      <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
      </div>
      <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min" />
    </div>
  );
}
