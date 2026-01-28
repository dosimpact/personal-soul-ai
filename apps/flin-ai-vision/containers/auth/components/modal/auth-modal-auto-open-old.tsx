// components/auth-modal.tsx
"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import useHydrate from "@/components/hooks/use-hydrate";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { createCurrentPageRedirectUrl } from "@/lib/utils/auth";
import { useSession } from "../../providers/session-context";
import { useState, useEffect } from "react";
import { amplitudeLogger } from "@/lib/amplitude/logger";
import { AE } from "@/lib/amplitude/event-type";
import { GoogleIcon } from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";

// phase 0.2 에서 사용한 모달, 추후 제거
export function AuthModalAutoOpen() {
  const { user, loading } = useSession();
  const isHydrate = useHydrate();
  const supabase = createSupabaseBrowserClient();
  const isLogin = user?.email;
  const [isOpen, setIsOpen] = useState(false);

  const redirectTo = createCurrentPageRedirectUrl();

  const handleGoogleLogin = async () => {
    try {
      amplitudeLogger.logClick("summary:login_google");

      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectTo,
        },
      });
    } catch (error) {}
  };

  // 로그인이 안되어 있으면 자동으로 Dialog 열기
  useEffect(() => {
    // 로딩이 완료되고 하이드레이션이 완료된 후에만 모달 상태 결정
    if (isHydrate && !loading) {
      if (!isLogin) {
        setIsOpen(true);
      } else if (isLogin) {
        setIsOpen(false);
      }
    }
  }, [isHydrate, isLogin, loading]);

  if (!isHydrate || loading) return null;

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-[425px] [&>button]:hidden">
        <DialogHeader>
          <DialogTitle className="text-[32px] leading-[1.2] text-center sm:text-left">
            3초만에 가입하고 <br />
            Flin AI를 이용해보세요!
          </DialogTitle>
          <DialogDescription className="text-[16px] leading-[1.5]">
            쏟아지는 트렌드를 3분만에 이해하게 해주는 <br />
            맞춤형 추천·요약 서비스 플린 AI
          </DialogDescription>
          <div className="h-2" />
          <Button
            className="h-[43px] rounded-[1px] w-full flex items-center justify-center gap-3 px-4 py-3 border  bg-white hover:bg-gray-50 transition-colors duration-200 text-gray-900 font-medium"
            onClick={handleGoogleLogin}
          >
            <GoogleIcon />
            Sign in with Google
          </Button>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
