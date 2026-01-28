"use client";

import { useEffect, useState } from "react";
import { AuthCheckModal } from "./hooks/useAuthCheckModal";
import { ConfirmModal } from "./hooks/useConfirmModal";

const ModalProvider = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <AuthCheckModal />
      <ConfirmModal />
    </>
  );
};

export { ModalProvider };
