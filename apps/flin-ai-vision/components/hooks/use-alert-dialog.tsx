"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import * as React from "react";
import { useCallback, useState } from "react";

interface AlertDialogOptions {
  title?: string;
  description?: string;
  cancelText?: string;
  confirmText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export const useAlertDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<AlertDialogOptions>({});

  const open = useCallback((newOptions: AlertDialogOptions) => {
    setOptions(newOptions);
    setIsOpen(true);
  }, []);

  const onConfirm = useCallback(() => {
    options.onConfirm?.();
    setIsOpen(false);
  }, [options]);

  const onCancel = useCallback(() => {
    options.onCancel?.();
    setIsOpen(false);
  }, [options]);

  const AlertDialogComponent = useCallback(() => {
    return (
      <AlertDialog open={isOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{options.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {options.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onCancel}>
              {options.cancelText || "취소"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={onConfirm}>
              {options.confirmText || "확인"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }, [isOpen, options, onCancel, onConfirm]);

  return {
    open,
    AlertDialog: AlertDialogComponent,
  };
};
