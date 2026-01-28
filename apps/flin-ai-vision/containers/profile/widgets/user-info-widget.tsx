import type React from "react";
import { ProfileAvatar } from "../elements/profile-avatar";
import { ProfileSection } from "../elements/profile-section";
import type { User } from "@supabase/supabase-js";
import { useAuth } from "@/containers/auth/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import { LogOut } from "lucide-react";

interface UserInfoWidgetProps {
  user: User;
  className?: string;
}

export function UserInfoWidget({ user, className }: UserInfoWidgetProps) {
  const { signOut } = useAuth();

  const handleLogout = () => {
    amplitudeLogger.logClick(AE.user.logout);
    signOut();
  };

  // user_metadata에서 정보 가져오기
  const avatarUrl = user.user_metadata?.avatar_url || null;
  const fullName = user.user_metadata?.full_name || null;
  const username =
    user.user_metadata?.username || user.user_metadata?.name || null;
  const email = user.email || "";

  return (
    <ProfileSection showSeparator={false} className={className}>
      <div className="flex items-center justify-between w-full flex-wrap gap-4">
        {/* 왼쪽: 아바타와 닉네임/이메일 */}
        <div className="flex items-center gap-4">
          <ProfileAvatar
            avatarUrl={avatarUrl}
            fullName={fullName}
            username={username}
            size="lg"
          />
          <div className="flex flex-col gap-0.5">
            <h1 className="text-2xl font-bold text-gray-900 leading-[36px]">
              {username || fullName || "환영합니다."}
            </h1>
            <p className="text-lg text-[#999999] leading-[27px]">
              {email || ""}
            </p>
          </div>
        </div>

        {/* 오른쪽: 로그아웃 버튼 */}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="text-[#999999] text-base font-medium h-auto p-0 hover:text-[#999999] hover:bg-transparent"
        >
          <LogOut color="#999999" />
          로그아웃
        </Button>
      </div>
    </ProfileSection>
  );
}
