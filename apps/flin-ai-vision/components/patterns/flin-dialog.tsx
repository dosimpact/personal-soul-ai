"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface FlinDialogProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: ReactNode;
  children: ReactNode;
  classNameDialogContent?: string;
}

/**
 * Flin 스타일의 일반화된 Dialog 컴포넌트
 * - Dialog 스타일, 닫기 버튼 등 Flin 스타일 유지
 * - 제목은 title prop으로 받아서 DialogTitle에 표시
 * - 콘텐츠는 children으로 받아서 일반화
 */
export function FlinDialog({
  isOpen,
  onOpenChange,
  title,
  children,
  classNameDialogContent = "",
}: FlinDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn("sm:max-w-[540px] px-[70px]", classNameDialogContent)}
      >
        <DialogHeader>
          {/* <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            className="absolute right-6 top-6 z-50 flex items-center justify-center w-8 h-8 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X strokeWidth={1} className="h-8 w-8" />
            <span className="sr-only">Close</span>
          </button> */}
          <DialogTitle>{title || ""}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
