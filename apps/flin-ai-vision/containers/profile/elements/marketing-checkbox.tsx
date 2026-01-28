import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface MarketingCheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

export function MarketingCheckbox({
  id,
  label,
  checked,
  onChange,
  className,
  disabled = false,
}: MarketingCheckboxProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
        className="h-[18px] w-[18px] rounded-[2px] border-gray-300 data-[state=checked]:bg-[#6634BC] data-[state=checked]:border-[#6634BC]"
      />
      <Label
        htmlFor={id}
        className="text-base text-[#222222] leading-[28px] cursor-pointer font-normal"
      >
        {label}
      </Label>
    </div>
  );
}
