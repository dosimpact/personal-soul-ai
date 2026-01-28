import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface CloseButtonProps {
  onClick: () => void;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export function CloseButton({
  onClick,
  className,
  size = "sm",
}: CloseButtonProps) {
  return (
    <Button
      variant="ghost"
      size={size}
      onClick={onClick}
      className={cn(
        "h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100",
        className
      )}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">닫기</span>
    </Button>
  );
}
