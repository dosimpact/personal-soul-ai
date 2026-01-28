"use client";

import { useRef, useState } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Button } from "@/components/ui/button";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { cn } from "@/lib/utils";

export function VideoSummaryResizeableLayout({
  leftSlot,
  rightSlot,
}: {
  leftSlot: React.ReactNode;
  rightSlot: React.ReactNode;
}) {
  const rightPanelRef = useRef<ImperativePanelHandle>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleToggle = () => {
    const panel = rightPanelRef.current;
    if (!panel) return;

    if (isCollapsed) {
      panel.expand();
      setIsCollapsed(false);
    } else {
      panel.collapse();
      setIsCollapsed(true);
    }
  };

  return (
    <ResizablePanelGroup direction="horizontal">
      <ResizablePanel defaultSize={70} minSize={50}>
        {leftSlot}
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel
        className="hidden md:block"
        ref={rightPanelRef}
        defaultSize={30}
        minSize={20}
        collapsible={true}
        collapsedSize={3}
        onCollapse={() => setIsCollapsed(true)}
        onExpand={() => setIsCollapsed(false)}
      >
        <div className="flex h-full flex-col px-2">
          {/* 64px 높이의 버튼 영역 */}
          <div className="flex h-12 items-center ">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggle}
              className="[&_svg]:size-5 [&_svg]:opacity-50"
              aria-label={isCollapsed ? "패널 펼치기" : "패널 접기"}
            >
              {isCollapsed ? <ChevronsLeft /> : <ChevronsRight />}
            </Button>
          </div>
          {/* 나머지 콘텐츠 영역 */}
          <div
            className={cn("flex-1 overflow-hidden", isCollapsed && "hidden")}
          >
            {rightSlot}
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
