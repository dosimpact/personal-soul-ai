"use client";

import { cn } from "@/lib/utils";
import { amplitudeLogger } from "@/lib/amplitude";
import { AE } from "@/lib/amplitude/event-type";

const TabNavigation = ({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) => {
  const tabs = [
    { id: "summary3line", label: "핵심요약", icon: "" },
    { id: "summaryArticle", label: "아티클", icon: "" },
    { id: "summaryQnA", label: "사고 확장 QnA", icon: "" },
  ];

  const handleTabClick = (tabId: string) => {
    // 탭 클릭 로그
    if (tabId === "summary3line") {
      amplitudeLogger.logClick(AE.summary.core);
    } else if (tabId === "summaryArticle") {
      amplitudeLogger.logClick(AE.summary.article);
    } else if (tabId === "summaryQnA") {
      amplitudeLogger.logClick(AE.summary.qna);
    }
    onTabChange(tabId);
  };

  return (
    <div
      className="
    sticky top-0 z-10 bg-white
    flex overflow-x-auto border-b border-gray-200 dark:border-gray-700 mb-4 sm:mb-8 scrollbar-hide gap-[26px]"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => handleTabClick(tab.id)}
          className={`flex items-center gap-1 sm:gap-2 py-4 px-1   text-xs sm:text-sm font-medium transition-colors relative whitespace-nowrap flex-shrink-0 ${
            activeTab === tab.id
              ? "text-flin2-foreground border-b-2 border-flin2-foreground"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          }`}
        >
          <span
            className={cn(
              "sm:text-[18px] text-[16px] sm:inline text-center flex-1",
              activeTab === tab.id ? "font-bold" : ""
            )}
          >
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default TabNavigation;
