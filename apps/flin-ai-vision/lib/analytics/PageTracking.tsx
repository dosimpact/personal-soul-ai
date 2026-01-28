"use client";

import { Suspense } from "react";
import { usePageTracking } from "./usePageTracking";

function PageTrackingContent() {
  usePageTracking();
  return null;
}

export default function PageTracking() {
  return (
    <Suspense fallback={null}>
      <PageTrackingContent />
    </Suspense>
  );
}
