"use client";

import dynamic from "next/dynamic";

// Portal을 사용하는 컴포넌트들을 지연 로딩하여 충돌 방지
const ModalProvider = dynamic(
  () =>
    import("@/containers/modals/modal.provider").then((mod) => ({
      default: mod.ModalProvider,
    })),
  {
    ssr: false,
    loading: () => null, // 로딩 중 아무것도 렌더링 안함
  }
);

export function ModalProviderWrapper() {
  return <ModalProvider />;
}
