import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from "lucide-react";

interface AdminErrorProps {
  error: string | Error;
  title?: string;
  description?: string;
  showRetry?: boolean;
  showHome?: boolean;
  showBack?: boolean;
  onRetry?: () => void;
  onHome?: () => void;
  onBack?: () => void;
  className?: string;
  variant?: 'default' | 'danger' | 'warning';
}

export function AdminError({
  error,
  title = "오류가 발생했습니다",
  description,
  showRetry = true,
  showHome = false,
  showBack = false,
  onRetry,
  onHome,
  onBack,
  className = '',
  variant = 'default'
}: AdminErrorProps) {
  const errorMessage = error instanceof Error ? error.message : error;
  
  const variantStyles = {
    default: {
      icon: "text-red-500",
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-800"
    },
    danger: {
      icon: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-800"
    },
    warning: {
      icon: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      text: "text-yellow-800"
    }
  };

  const styles = variantStyles[variant];

  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <div className={`${styles.bg} ${styles.border} border rounded-lg p-6 max-w-md w-full`}>
        <div className={`${styles.icon} text-6xl mb-4 flex justify-center`}>
          <AlertTriangle size={64} />
        </div>
        
        <h3 className={`text-lg font-semibold ${styles.text} mb-2`}>
          {title}
        </h3>
        
        {description && (
          <p className={`${styles.text} mb-4 text-sm`}>
            {description}
          </p>
        )}
        
        <div className={`${styles.text} mb-6 p-3 bg-white rounded border text-sm font-mono text-left`}>
          {errorMessage}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          {showRetry && onRetry && (
            <Button
              onClick={onRetry}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw size={16} />
              다시 시도
            </Button>
          )}
          
          {showBack && onBack && (
            <Button
              onClick={onBack}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              뒤로 가기
            </Button>
          )}
          
          {showHome && onHome && (
            <Button
              onClick={onHome}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Home size={16} />
              홈으로
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// 간단한 에러 메시지만 표시하는 컴포넌트
export function AdminErrorMessage({ 
  error, 
  className = '' 
}: { 
  error: string | Error; 
  className?: string;
}) {
  const errorMessage = error instanceof Error ? error.message : error;
  
  return (
    <div className={`flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 ${className}`}>
      <AlertTriangle size={16} />
      <span className="text-sm font-medium">{errorMessage}</span>
    </div>
  );
}

// 인라인 에러 표시 컴포넌트
export function AdminInlineError({ 
  error, 
  className = '' 
}: { 
  error: string | Error; 
  className?: string;
}) {
  const errorMessage = error instanceof Error ? error.message : error;
  
  return (
    <div className={`flex items-center gap-1 text-red-600 text-sm ${className}`}>
      <AlertTriangle size={14} />
      <span>{errorMessage}</span>
    </div>
  );
}
