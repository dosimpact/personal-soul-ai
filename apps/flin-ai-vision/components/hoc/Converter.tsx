interface ConverterProps {
  children: React.ReactNode;
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  emptyFallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
}

export function Converter({
  children,
  isLoading,
  loadingFallback,
  errorFallback,
  isError,
  isEmpty,
  emptyFallback,
}: ConverterProps) {
  if (isLoading) return loadingFallback;
  if (isError) return errorFallback;
  if (isEmpty) return emptyFallback;

  return children;
}
