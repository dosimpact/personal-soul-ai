"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useConfirmModalStore } from "../store/confirm-modal-store";

export function ConfirmModal() {
  const { isOpen, setClose, dialogProps } = useConfirmModalStore();

  return (
    <Dialog modal open={isOpen} onOpenChange={(open) => !open && setClose()}>
      <DialogContent
        className="sm:max-w-md p-6 bg-background"
        // onInteractOutside={(e) => e.preventDefault()}
        // onPointerDownOutside={(e) => e.preventDefault()}
        // onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center text-center">
          <h2 className="text-lg font-semibold mb-4">
            {dialogProps.mainTitle}
          </h2>

          <p className="text-sm text-foreground mb-6">{dialogProps.subTitle}</p>

          <div className="flex gap-3 w-full">
            <Button
              variant="outline"
              onClick={dialogProps.onCancel}
              className="flex-1"
            >
              {dialogProps.onCancelText}
            </Button>
            <Button
              variant="default"
              onClick={dialogProps.onOk}
              className="flex-1 bg-blue-500 hover:bg-blue-600"
            >
              {dialogProps.onOkText}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
