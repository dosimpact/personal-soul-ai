"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as React from "react";

import { useIsMobileTouchable } from "@/components/hooks/use-mobile";
import { useOutsideClick } from "@/components/hooks/use-outside-click";
import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;

const Tooltip = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn(
          "z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
});
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

const TooltipClickable = ({
  children,
  tooltipContent,
  defaultOpen = false,
  usingOnboarding = false,
  tooltipVisible = true,
}: {
  children: React.ReactNode;
  tooltipContent: React.ReactNode;
  defaultOpen?: boolean;
  usingOnboarding?: boolean;
  tooltipVisible?: boolean;
}) => {
  const [open, setOpen] = React.useState(defaultOpen);
  const isOnboarded = React.useRef(!usingOnboarding);
  const isMobileTouchable = useIsMobileTouchable();

  React.useEffect(() => {
    if (isOnboarded.current) return;
    if (open) {
      isOnboarded.current = true;
      window.setTimeout(() => {
        setOpen(false);
      }, 2000);
    }
  }, [open]);

  const tooltipRef = useOutsideClick(
    () => {
      setOpen(false);
    },
    { enabled: open }
  );

  if (!tooltipVisible) return <>{children}</>;

  if (isMobileTouchable) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip open={open}>
          <TooltipTrigger
            onClick={() => {
              setOpen((v) => !v);
            }}
          >
            <span ref={tooltipRef}>{children}</span>
          </TooltipTrigger>
          <TooltipContent>{tooltipContent}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger
          onClick={() => {
            if (!open) setOpen(true);
          }}
        >
          <span>{children}</span>
        </TooltipTrigger>
        <TooltipContent>{tooltipContent}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export { TooltipClickable };
