import React from "react";
import { ProfileSection } from "../elements/profile-section";
import { EditButton } from "../elements/edit-button";
import { getJobDisplayText } from "../utils/profile.utils";
import { useModal } from "../modal/hooks/use-modal";

interface JobInfoWidgetProps {
  job: string[] | null;
  className?: string;
}

export function JobInfoWidget({ job, className }: JobInfoWidgetProps) {
  const { open } = useModal("job");

  const displayText = getJobDisplayText(job);

  const handleEditClick = () => {
    open();
  };

  return (
    <ProfileSection showSeparator={false} className={className}>
      <div className="flex flex-col gap-[6px]">
        {/* 라벨과 수정 버튼 */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-medium text-[#999999] leading-[28px]">
            직무
          </h3>
          <EditButton onClick={handleEditClick} />
        </div>
        {/* 직무 텍스트 */}
        <div>
          <p className="text-lg text-[#222222] leading-[26px]">{displayText}</p>
        </div>
      </div>
    </ProfileSection>
  );
}
