import { Button } from "@/components/ui/button";
import { sentryLogger } from "@/lib/logger/sentry-logger";
import { RefreshCw } from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";

interface FetchErrorProps {
  onRetry?: () => void;
}

export function FetchError({ onRetry }: FetchErrorProps) {
  return (
    <span className="flex items-center gap-2">
      <span className="text-sm text-gray-500">데이터 로딩에 실패했어요.</span>
      {onRetry && (
        <Button onClick={() => onRetry?.()} variant="ghost" size="sm">
          <RefreshCw />
        </Button>
      )}
    </span>
  );
}

export function FetchErrorBoundaryWithRetry({
  children,
  onRetry,
}: {
  children: React.ReactNode;
  onRetry: () => void;
}) {
  return (
    <ErrorBoundary
      onError={(error) => {
        sentryLogger.error("FetchErrorBoundaryWithRetry error", error);
      }}
      fallback={
        <div className="flex justify-center items-center h-full w-full">
          <FetchError onRetry={onRetry} />
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}
