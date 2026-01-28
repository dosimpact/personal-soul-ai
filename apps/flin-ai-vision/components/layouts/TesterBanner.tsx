"use client";

import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { COOKIE_KEYS } from "@/components/constants";
import { amplitudeLogger } from "@/lib/amplitude";

const TESTER_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSc8xm4a_QQztaE2tbRO_eqT4pNlY8sTSAsFTYBVUZroJ8qciQ/viewform";

const TESTER_BANNER_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30일

export function TesterBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 쿠키 확인하여 닫혔는지 체크
    const isClosed = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_KEYS.TESTER_BANNER_CLOSED}=`));

    if (!isClosed) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    // 쿠키에 닫기 상태 저장
    document.cookie = `${COOKIE_KEYS.TESTER_BANNER_CLOSED}=true; path=/; max-age=${TESTER_BANNER_COOKIE_MAX_AGE}`;
    setIsVisible(false);
  };

  const handleLinkClick = () => {
    amplitudeLogger.logClick("top_banner_tester");
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="flex-shrink-0 border-b">
      <Alert className="rounded-none border-0 py-2.5 px-4 [&>svg]:hidden relative bg-[#5500e6]">
        <AlertDescription className="flex items-center justify-center gap-2 md:gap-3 flex-wrap md:flex-nowrap">
          <span className="text-[10px] md:text-sm leading-relaxed text-center font-bold text-[#FFFFFF]">
            기획자·PM/PO을 위한 요약 서비스 Flin AI 사전 테스터 모집 중
          </span>
          <Button
            asChild
            size="sm"
            variant="secondary"
            className="shrink-0 whitespace-nowrap text-[10px] md:text-sm"
          >
            <a
              href={TESTER_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
            >
              신청하러 가기
            </a>
          </Button>
        </AlertDescription>
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-white/20 rounded-sm transition-colors"
          aria-label="닫기"
        >
          <X className="h-4 w-4 text-[#FFFFFF]" />
        </button>
      </Alert>
    </div>
  );
}
