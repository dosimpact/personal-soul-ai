import type React from "react";
import { cn } from "@/lib/utils";

interface ModalPaddingProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * 모달 콘텐츠 패딩 컴포넌트
 * 모바일: px-4, 데스크톱: px-[70px]
 */
export function ModalPadding({
  children,
  className,
  ...props
}: ModalPaddingProps) {
  return (
    <div className={cn("px-4 md:px-[70px]", className)} {...props}>
      {children}
    </div>
  );
}
