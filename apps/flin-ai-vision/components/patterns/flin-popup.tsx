"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface FlinPopupProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  message: string;
  onCancel?: () => void;
  onConfirm?: () => void;
  cancelText?: string;
  confirmText?: string;
  classNameDialogContent?: string;
}

/**
 * Flin 스타일의 두 개 버튼이 있는 팝업 컴포넌트
 * - Figma 디자인에 맞춘 스타일
 * - 제목, 메시지, 취소/확인 버튼 지원
 * - AlertDialog 기반으로 구현
 */
export function FlinPopup({
  open,
  onOpenChange,
  title = "알림",
  message,
  onCancel,
  onConfirm,
  cancelText = "취소",
  confirmText = "확인",
  classNameDialogContent = "",
}: FlinPopupProps) {
  const handleCancel = () => {
    onCancel?.();
    onOpenChange?.(false);
  };

  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange?.(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn(
          "w-[400px] min-h-[242px] rounded-[20px] p-0 bg-white flex flex-col border-0",
          classNameDialogContent
        )}
      >
        {/* X 닫기 버튼 */}
        <button
          type="button"
          onClick={() => onOpenChange?.(false)}
          className="absolute right-5 top-5 z-50 flex items-center justify-center w-6 h-6 opacity-70 transition-opacity hover:opacity-100 focus:outline-none"
        >
          <X strokeWidth={1.5} className="h-6 w-6 text-[#222222]" />
          <span className="sr-only">Close</span>
        </button>

        {/* 상단 영역 (제목 + 본문) */}
        <div className="flex-1 flex flex-col">
          {/* 제목 */}
          <div className="py-[22px] pl-8">
            <h2 className="text-[20px] font-bold leading-5 text-[#222222]">
              {title}
            </h2>
          </div>
          {/* 구분선 */}
          <div className="w-full h-px bg-[#cccccc]" />

          {/* 본문 메시지 */}
          <div className="px-8 pt-8 flex flex-col items-center justify-center flex-1">
            <p className="text-base font-bold leading-[22px] text-center text-[#222222] max-w-[336px]">
              {message}
            </p>
          </div>
        </div>

        {/* 버튼 영역 */}
        <div className="flex gap-2 px-8 pb-6 pt-6">
          {/* 취소 버튼 */}
          <AlertDialogCancel
            onClick={handleCancel}
            className="w-[164px] h-12 rounded-md bg-white border border-[#cccccc] text-base font-normal text-[#222222] hover:bg-gray-50 transition-colors m-0 rounded-[6px]"
          >
            {cancelText}
          </AlertDialogCancel>

          {/* 확인 버튼 */}
          <AlertDialogAction
            onClick={handleConfirm}
            className="w-[164px] h-12 rounded-md bg-flin-purple-4 text-base font-bold text-white hover:bg-flin-purple-4 transition-colors m-0 rounded-[6px] "
          >
            {confirmText}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Flin 스타일의 일반화된 Dialog 컴포넌트 (기존 호환성 유지)
 * - Dialog 스타일, 닫기 버튼 등 Flin 스타일 유지
 * - 콘텐츠는 children으로 받아서 일반화
 */
interface FlinDialogProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  classNameDialogContent?: string;
}

export function FlinDialog({
  isOpen,
  onOpenChange,
  children,
  classNameDialogContent = "",
}: FlinDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "sm:max-w-[540px] [&>button]:hidden px-[70px]",
          classNameDialogContent
        )}
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => onOpenChange?.(false)}
            className="absolute right-6 top-6 z-50 flex items-center justify-center w-8 h-8 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X strokeWidth={1} className="h-8 w-8" />
            <span className="sr-only">Close</span>
          </button>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
