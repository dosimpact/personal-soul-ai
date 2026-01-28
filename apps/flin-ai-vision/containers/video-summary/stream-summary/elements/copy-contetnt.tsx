"use client";

import { Copy } from "lucide-react";
import { useCopyToClipboard } from "usehooks-ts";
import { toastWithAlertType } from "@/lib/constants/toast-alert-type.constant";
import { createFlinAISuffix } from "@/components/utils";

interface CopyContentProps {
  text: string;
  className?: string;
  usingFlinAISuffix?: boolean;
}

export const CopyContent = ({
  text,
  className,
  usingFlinAISuffix = false,
}: CopyContentProps) => {
  const [, copy] = useCopyToClipboard();

  const handleCopy = async () => {
    try {
      if (usingFlinAISuffix) {
        const flinAISuffix = createFlinAISuffix();
        await copy(`${text}${flinAISuffix}`);
      } else {
        await copy(text);
      }
      toastWithAlertType("copySuccess", { type: "success" });
    } catch (error) {
      toastWithAlertType("copyError", { type: "error" });
    }
  };

  return (
    <span
      onClick={handleCopy}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCopy();
        }
      }}
      role="button"
      tabIndex={0}
      className={`flex items-center gap-1 text-gray-700 hover:text-gray-900 transition-colors cursor-pointer ${className || ""}`}
    >
      <Copy size={16} className="text-gray-700" />
      <span className="text-sm font-medium">복사</span>
    </span>
  );
};
