"use client";

import { useState } from "react";
import type * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import Spacing from "@/components/ui/spacing";
import { useAuthCheckModal } from "@/containers/auth/hooks/useAuthCheckModal";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";
import { RotateCw } from "lucide-react";

export type RetryReason = "missing_or_partial" | "poor_quality";

export interface RetryModalProps {
  onRetry: (selectedReasons: RetryReason[]) => void;
  onClose?: () => void;
  trigger?: React.ReactNode;
}

const REASON_OPTIONS: Array<{
  value: RetryReason;
  label: string;
}> = [
  {
    value: "missing_or_partial",
    label: "요약 결과가 누락되거나 일부만 출력됐어요",
  },
  {
    value: "poor_quality",
    label: "요약 결과의 품질이 좋지않아요",
  },
];

export function RetryModal({ onRetry, onClose }: RetryModalProps) {
  const { authGuard } = useAuthCheckModal();

  const [open, setOpen] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<RetryReason[]>([]);

  const toggleReason = (reason: RetryReason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    );
  };

  const handleRetry = () => {
    if (selectedReasons.length > 0) {
      const selectedOptions = REASON_OPTIONS.filter((option) =>
        selectedReasons.includes(option.value)
      );
      amplitudeLogger.logClick(AE.summary.retry_request, {
        selectedReasons,
        selectOptions: selectedOptions.map((opt) => opt.label),
      });
      onRetry(selectedReasons);
      setSelectedReasons([]);
      setOpen(false);
      onClose?.();
    }
  };

  const handleClose = () => {
    setSelectedReasons([]);
    onClose?.();
  };

  const handleOpenChange = authGuard((isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      amplitudeLogger.logClick(AE.summary.problem);
    } else {
      handleClose();
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <span className="hover:underline text-[14px] text-[#565656] flex items-center gap-1 leading-[20px]">
          <RotateCw size={18} />
          <span>재생성</span>
        </span>
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-32px)] max-w-[512px] p-4 sm:p-6 bg-background [&>button]:hidden">
        <DialogHeader className="text-center">
          <DialogClose className="absolute right-4 top-4 sm:right-6 sm:top-6">
            <X
              strokeWidth={1}
              className="h-6 w-6 sm:h-8 sm:w-8"
              onClick={handleClose}
            />
          </DialogClose>

          <section className="p-4 sm:p-[20px]">
            <Spacing height={8} />
            <DialogTitle className="text-[20px] sm:text-[26px] font-bold text-center">
              문제가 발생한 부분에 대해 알려주세요!
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-2 text-center">
              최소 1개의 항목을 선택해주세요.
            </DialogDescription>

            <Spacing height={24} />

            <div className="flex flex-col gap-2 sm:gap-3">
              {REASON_OPTIONS.map((option) => {
                const isSelected = selectedReasons.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleReason(option.value)}
                    className={cn(
                      "w-full p-3 sm:p-4 rounded-full border text-center transition-colors font-semibold text-sm sm:text-base",
                      "hover:bg-accent hover:text-accent-foreground",
                      isSelected
                        ? "border-flin-purple-4 bg-background"
                        : "border-border bg-background"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <Spacing height={24} />

            <Button
              onClick={handleRetry}
              disabled={selectedReasons.length === 0}
              className="w-full mt-4 sm:mt-6 bg-flin-purple-4 text-flin-white 
            hover:bg-flin-purple-4 hover:text-flin-white rounded-[6px] h-[56px] text-[16px] sm:text-[18px] font-[500]
            disabled:bg-[#E4E4E4] disabled:text-[#A2A2A2]"
            >
              요약 재시도하기
            </Button>
          </section>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
