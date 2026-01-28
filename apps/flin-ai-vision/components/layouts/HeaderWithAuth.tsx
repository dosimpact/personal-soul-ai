"use client";

import type { ReactNode } from "react";
import { FlinLogo } from "../icons/flin";
import Link from "next/link";
import { Button } from "../ui/button";
import { useAuth } from "@/containers/auth/hooks/useAuth";
import { useAuthCheckModal } from "@/containers/auth/hooks/useAuthCheckModal";
import { useSession } from "@/containers/auth/providers/session-context";
import { ProfileAvatar } from "@/containers/profile/elements/profile-avatar";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import { useProfileOnboardingProcess } from "@/containers/profile/hooks/use-profile-onboarding-process";

// flin phase 1 에서 사용되는 헤더

export interface NavigationItem {
  label: string;
  href: string;
}

export interface Logo {
  text: string;
  icon?: ReactNode;
  href: string;
}

export interface Actions {
  login: string;
  getStarted: string;
}

export interface HeaderData {
  logo: Logo;
  navigation: NavigationItem[];
  actions: Actions;
}

const headerData: {
  logo: HeaderData["logo"];
} = {
  logo: {
    text: "Flin AI ",
    icon: <FlinLogo size={21} />,
    href: "/",
  },
};

export function HeaderWithAuth() {
  const { isLoggedIn } = useAuth();
  const { open: openLoginModal } = useAuthCheckModal();
  const { user } = useSession();

  // 온보딩 프로세스 체크 - 온보딩이 필요하면 자동으로 리다이렉트
  useProfileOnboardingProcess({
    redirectToHome: false, // 홈으로 리다이렉트하지 않음
    redirectToOnboarding: true, // 온보딩이 필요한 경우 온보딩 페이지로 리다이렉트
  });

  // user_metadata에서 정보 가져오기
  const avatarUrl = user?.user_metadata?.avatar_url || null;
  const fullName = user?.user_metadata?.full_name || null;
  const username =
    user?.user_metadata?.username || user?.user_metadata?.name || null;

  return (
    <header className="h-full flex items-center justify-between px-4 md:px-10 border-b border-[#E5E5EA]">
      <Link href={headerData.logo.href}>
        <div className="h-[20px]">{headerData.logo.icon}</div>
      </Link>
      <div>
        {isLoggedIn && user && (
          <Link href="/profile">
            <ProfileAvatar
              avatarUrl={avatarUrl}
              fullName={fullName}
              username={username}
              size="sm"
              className="cursor-pointer"
            />
          </Link>
        )}
        {!isLoggedIn && (
          <div className="flex items-center gap-0 md:gap-4 ">
            {/* <Button
              className="hidden md:block"
              variant="ghost"
              onClick={() => {
                amplitudeLogger.logClick(AE.user.login);
                openLoginModal();
              }}
            >
              로그인
            </Button> */}
            <Button
              className="rounded-[4px] bg-flin-purple-4 text-white"
              onClick={() => {
                amplitudeLogger.logClick(AE.header.free_trial);
                openLoginModal();
              }}
            >
              무료 사용하기
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
