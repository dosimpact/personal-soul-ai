"use client";
import { GoogleIcon } from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";
import { FlinLogo } from "@/components/icons/flin";
import Spacing from "@/components/ui/spacing";
import { createCurrentPageRedirectUrl } from "@/lib/utils/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import Link from "next/link";
import { FlinDialog } from "@/components/patterns/flin-dialog";

// 로그인 모달 View Layer
export function AuthModalDialog({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const supabase = createSupabaseBrowserClient();

  const onGoogleLogin = async () => {
    try {
      amplitudeLogger.logClick(AE.user.login_modal_google);

      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: createCurrentPageRedirectUrl(),
        },
      });
    } catch (error) {}
  };
  return (
    <FlinDialog isOpen={isOpen} onOpenChange={onOpenChange} title="">
      <Spacing height={73} />
      <div className="flex flex-col items-center justify-center">
        <FlinLogo size={40} />
        <Spacing height={40} />
        <div className="text-[26px] leading-[36px] text-[#191919] text-center">
          <strong className="font-bold">3초</strong>만에 가입하고 <br />
          무료로 이용해보세요!
        </div>
      </div>
      <Spacing height={24} />
      <Button
        className="flex items-center justify-center gap-3
          h-[72px] rounded-2 w-full px-4 py-3 border bg-white text-gray-900 text-[18px]"
        onClick={onGoogleLogin}
      >
        <GoogleIcon size={24} />
        <span className="font-semibold">구글 계정으로 로그인 하기</span>
      </Button>

      <Spacing height={110} />
      <span className="text-[13px] text-[#999999] text-center">
        로그인 시 하단 정책에 모두 동의한 것으로 간주합니다.
      </span>
      <div className="flex flex-row items-center justify-center gap-[18px]">
        <Button
          variant="link"
          className="p-0 text-[13px] text-[#999999] text-center"
          asChild
        >
          <Link href="/ko/terms" onClick={() => onOpenChange?.(false)}>
            서비스 이용약관
          </Link>
        </Button>
        <Button
          variant="link"
          className="p-0 text-[13px] text-[#999999] text-center"
          asChild
        >
          <Link href="/ko/privacy" onClick={() => onOpenChange?.(false)}>
            개인정보 처리방침
          </Link>
        </Button>
      </div>
    </FlinDialog>
  );
}
