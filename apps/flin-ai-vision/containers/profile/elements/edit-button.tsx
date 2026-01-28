import React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EditButtonProps {
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
}

export function EditButton({
  onClick,
  className,
  disabled = false,
  variant = "outline",
  size = "sm",
}: EditButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "h-8 px-[15px] py-1.5 rounded-[20px] border border-[#d8d8d8] text-[#565656] text-sm leading-5 font-normal hover:bg-transparent hover:border-[#d8d8d8] hover:text-[#565656]",
        className
      )}
    >
      수정
    </Button>
  );
}
