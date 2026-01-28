import type { AdminV2LoadingState } from "../types/admin-v2.types";

interface AdminLoadingProps extends AdminV2LoadingState {
  className?: string;
}

export function AdminLoading({
  loading,
  error,
  retry,
  className = "",
}: AdminLoadingProps) {
  if (!loading && !error) return null;

  if (error) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-8 text-center ${className}`}
      >
        <div className="text-red-500 text-6xl mb-4">⚠</div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 transition-colors duration-200">
          오류가 발생했습니다
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 transition-colors duration-200">
          {error}
        </p>
        {retry && (
          <button
            type="button"
            onClick={retry}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            다시 시도
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 ${className}`}
    >
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
      <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">
        로딩 중...
      </p>
    </div>
  );
}

export function AdminLoadingSpinner({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div
      className={`animate-spin rounded-full border-b-2 border-blue-600 ${sizeClasses[size]} ${className}`}
    />
  );
}

export function AdminLoadingSkeleton({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={`skeleton-line-${i}`}
          className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse transition-colors duration-200"
          style={{ width: `${Math.random() * 40 + 60}%` }}
        />
      ))}
    </div>
  );
}
