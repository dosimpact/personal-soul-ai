"use client";

import React, { useState } from "react";
import { ProfileSection } from "../elements/profile-section";
import { Button } from "@/components/ui/button";
import { deleteAuthUser } from "@/actions/flin-ai-supabase/auth.action";
import { Mail } from "lucide-react";
import { FlinPopup } from "@/components/patterns/flin-popup";
import { useAuth } from "@/containers/auth/hooks/useAuth";
import { SUPPORT_LINK } from "@/components/constants";

interface AccountWidgetProps {
  className?: string;
}

export function AccountWidget({ className }: AccountWidgetProps) {
  const [isWithdrawPopupOpen, setIsWithdrawPopupOpen] = useState(false);
  const { signOut } = useAuth();

  const handleWithdrawClick = () => {
    setIsWithdrawPopupOpen(true);
  };

  const handleWithdrawConfirm = async () => {
    try {
      const result = await deleteAuthUser({ confirmationText: "회원탈퇴" });

      if (result.success) {
        alert("계정이 성공적으로 삭제되었습니다.");
        // 로그아웃 처리
        await signOut();
        // 로그아웃 후 홈페이지로 리다이렉트
        window.location.href = "/";
      } else {
        alert(`회원탈퇴 중 오류가 발생했습니다: ${result.message}`);
      }
    } catch (error) {
      console.error("회원탈퇴 오류:", error);
      alert("회원탈퇴 중 오류가 발생했습니다.");
    }
  };

  const handleWithdrawCancel = () => {
    setIsWithdrawPopupOpen(false);
  };

  const handleFeedbackClick = () => {
    window.open(SUPPORT_LINK, "_blank");
  };

  return (
    <>
      <ProfileSection showSeparator={false} className={className}>
        <div className="flex flex-col gap-4 pt-6">
          {/* Flin에 의견 보내기 */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleFeedbackClick}
              variant="link"
              className="text-[#222222] text-sm leading-[24px] p-0 h-auto font-medium hover:text-[#222222]"
            >
              <Mail className="h-5 w-5 text-[#8c8c8c]" />
              Flin에 의견 보내기
            </Button>
          </div>

          {/* 회원탈퇴 */}
          <div>
            <Button
              variant="link"
              onClick={handleWithdrawClick}
              className="text-[#999999] text-sm leading-[28px] p-0 h-auto font-normal hover:text-[#999999]"
            >
              회원탈퇴
            </Button>
          </div>
        </div>
      </ProfileSection>

      <FlinPopup
        open={isWithdrawPopupOpen}
        onOpenChange={setIsWithdrawPopupOpen}
        title="회원탈퇴"
        message="회원 탈퇴 시, 현재 계정 정보와 요약 기록을 포함한 모든 활동 내역이 삭제되며, 복구할 수 없습니다. 정말 탈퇴하시겠습니까🥹"
        onCancel={handleWithdrawCancel}
        onConfirm={handleWithdrawConfirm}
        cancelText="다음에 할게요!"
        confirmText="탈퇴하기"
      />
    </>
  );
}
