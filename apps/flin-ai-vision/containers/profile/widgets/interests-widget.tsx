import React from "react";
import { ProfileSection } from "../elements/profile-section";
import { EditButton } from "../elements/edit-button";
import { getInterestsDisplayText } from "../utils/profile.utils";
import { useModal } from "../modal/hooks/use-modal";

interface InterestsWidgetProps {
  interests: string[] | null;
  className?: string;
}

export function InterestsWidget({
  interests,
  className,
}: InterestsWidgetProps) {
  const { open } = useModal("interests");

  const displayInterests = getInterestsDisplayText(interests);

  const handleEditClick = () => {
    open();
  };

  return (
    <ProfileSection showSeparator={false} className={className}>
      <div className="flex flex-col gap-[14px]">
        {/* 라벨과 수정 버튼 */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-medium text-[#999999] leading-[28px]">
            관심사
          </h3>
          <EditButton onClick={handleEditClick} />
        </div>
        {/* 관심사 태그들 */}
        <div className="flex flex-col gap-4">
          {displayInterests.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {displayInterests.map((interest) => (
                <div
                  key={interest}
                  className="px-[10px] h-7 rounded-[36px] bg-flin-purple-1 border border-flin-purple-[#A18BFF]/25"
                >
                  <span className="text-[13px] text-flin-purple-4 leading-5">
                    {interest}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">관심사를 선택해주세요</p>
          )}
          {/* 설명 텍스트 */}
          <p className="text-xs text-[#999999] leading-[14px]">
            플린 AI에서 제공하는 맞춤 콘텐츠 데이터로 활용됩니다.
          </p>
        </div>
      </div>
    </ProfileSection>
  );
}
