import type React from "react";
import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { getModalConfig } from "../utils/modal.utils";
import type { ModalProps } from "../types/modal.types";

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // 모달 외부 클릭으로 닫기
  const handleBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={cn(
          "sm:max-w-md",
          "bg-white rounded-lg shadow-lg",
          "border-0 p-6",
          "animate-in zoom-in-95 duration-200"
        )}
        onPointerDownOutside={handleBackdropClick}
      >
        <div className="flex justify-between items-start mb-4">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="text-sm text-gray-600">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
        </div>

        <div ref={modalRef} className="space-y-4">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}
