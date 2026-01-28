"use client";
import type React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, House } from "lucide-react";
import { ExclamationIcon } from "@/components/icons/basic";
import { SUPPORT_LINK } from "./constants";

export interface ErrorViewProps {
  title?: string;
  description?: string | React.ReactNode;
  backButtonText?: string;
  homeButtonText?: string;
  supportText?: string;
  supportLinkText?: string;
  onContactSupport?: () => void;
  iconColor?: string;
  iconBgColor?: string;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title,
  description,
  backButtonText = "",
  homeButtonText = "",
  supportText = "",
  supportLinkText = "",
  onContactSupport,
  iconColor = "#ffffff",
  iconBgColor = "bg-flin-purple-4",
}) => {
  const router = useRouter();

  const handleGoBack = () => {
    if (window.location.pathname === "/") {
      window.location.reload();
    } else {
      router.replace("/");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16">
      <div className="flex flex-col items-center gap-4 max-w-[692px] w-full">
        {/* 아이콘 원 */}
        <div
          className={`w-32 h-32 rounded-full ${iconBgColor} flex items-center justify-center`}
        >
          <ExclamationIcon size={64} color={iconColor} />
        </div>

        {/* 텍스트 영역 */}
        {title && (
          <div className="flex flex-col items-center gap-4 w-full">
            <h1 className="text-[48px] font-bold text-flin-purple-4 text-center leading-[76.8px]">
              {title}
            </h1>
            {description && (
              <div className="text-base text-[#4a5568] text-center leading-6 max-w-[449px]">
                {typeof description === "string" ? (
                  <p>{description}</p>
                ) : (
                  description
                )}
              </div>
            )}
          </div>
        )}

        {/* 버튼 영역 */}
        <div className="flex items-center justify-center gap-4 mt-8">
          {/* 이전 페이지 버튼 */}
          {backButtonText && (
            <button
              type="button"
              onClick={handleGoBack}
              className="flex items-center justify-center gap-2 h-[52px] px-6 rounded-[10px] border border-flin-purple-4 bg-white text-flin-purple-4 font-bold text-base hover:bg-gray-50 transition-colors"
            >
              <Search size={20} color="#7333e0" />
              <span>{backButtonText}</span>
            </button>
          )}

          {/* 홈으로 가기 버튼 */}
          {homeButtonText && (
            <Link
              href="/"
              className="flex items-center justify-center gap-2 h-[52px] px-6 rounded-[10px] bg-flin-purple-4 text-white font-bold text-base hover:bg-[#6229c7] transition-colors"
            >
              <House size={20} color="#ffffff" />
              <span>{homeButtonText}</span>
            </Link>
          )}
        </div>

        {/* 하단 고객 지원 링크 */}
        {(onContactSupport || supportText) && (
          <div className="w-full border-t border-gray-200 pt-8 mt-10">
            <div className="flex items-center justify-center gap-2">
              {supportText && (
                <span className="text-base text-[#6a7280] ">{supportText}</span>
              )}
              {onContactSupport && (
                <button
                  type="button"
                  onClick={onContactSupport}
                  className="text-base text-flin-purple-4 underline hover:text-[#6229c7] transition-colors font-bold"
                >
                  {supportLinkText}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 404 Not Found View
export const NotFoundView404: React.FC<
  Omit<ErrorViewProps, "title" | "description">
> = (props) => {
  return (
    <ErrorView
      title="페이지를 찾을 수 없어요"
      description={
        <>
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
          <br />
          아래 버튼을 클릭해 Flin AI를 이용해주세요!
        </>
      }
      backButtonText="이전 페이지"
      homeButtonText="홈으로 가기"
      supportLinkText="Flin AI에 의견 보내기"
      onContactSupport={() => {
        if (window) {
          window.open(SUPPORT_LINK, "_blank");
        }
      }}
      {...props}
    />
  );
};

// 500 Server Error View
export const ErrorView500: React.FC<
  Omit<ErrorViewProps, "title" | "description">
> = (props) => {
  return (
    <ErrorView
      title="서버 오류가 발생했어요"
      description={
        <>
          일시적인 서버 오류가 발생했습니다.
          <br />
          잠시 후 다시 시도해주세요.
        </>
      }
      homeButtonText="홈으로 가기"
      supportText="도움이 필요하신가요?"
      supportLinkText="Flin AI에 의견 보내기"
      onContactSupport={() => {
        if (window) {
          window.open(SUPPORT_LINK, "_blank");
        }
      }}
      {...props}
    />
  );
};

// Named exports as requested
export const NotFound404View = NotFoundView404;
export const Error500View = ErrorView500;

// Alias for backward compatibility
export const NotFoundView = NotFoundView404;
