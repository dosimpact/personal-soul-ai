import type React from "react";
import { ProfileSection } from "../elements/profile-section";
import type { MarketingPreferences } from "../types/marketing.types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

interface MarketingWidgetProps {
  marketing: MarketingPreferences;
  onMarketingChange: (updates: Partial<MarketingPreferences>) => void;
  disabled?: boolean;
  className?: string;
}

export function MarketingWidget({
  marketing,
  onMarketingChange,
  disabled = false,
  className,
}: MarketingWidgetProps) {
  const router = useRouter();

  const handleEmailChange = (checked: boolean | "indeterminate") => {
    // indeterminate 상태는 false로 처리
    const isChecked = checked === true;
    onMarketingChange({ email_marketing: isChecked });
  };

  const handleTermsClick = () => {
    router.push("/marketing-terms");
  };

  return (
    <ProfileSection showSeparator={false} className={className}>
      <div className="flex flex-col gap-6">
        {/* 라벨과 약관보기 링크 */}
        <div className="flex items-center gap-2">
          <h3 className="text-base font-medium text-[#999999] leading-[28px]">
            마케팅 정보 수신
          </h3>
          <Button
            variant="link"
            size="sm"
            onClick={handleTermsClick}
            className="underline text-[#666666] text-[13px] leading-[26px] p-0 h-auto font-normal hover:text-[#666666]"
          >
            약관보기
          </Button>
        </div>

        {/* 마케팅 설정 체크박스 */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <Checkbox
              id="email-marketing"
              checked={marketing.email_marketing}
              onCheckedChange={handleEmailChange}
              disabled={disabled}
              className="h-[18px] w-[18px] rounded-[2px] border-gray-300 data-[state=checked]:bg-[#6634BC] data-[state=checked]:border-[#6634BC] disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <Label
              htmlFor="email-marketing"
              className="text-base text-[#222222] leading-[28px] cursor-pointer font-normal"
            >
              동의
            </Label>
          </div>
        </div>
      </div>
    </ProfileSection>
  );
}
