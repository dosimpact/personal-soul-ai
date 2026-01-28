"use client";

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
    { id: "summary3line", label: "핵심 요약", icon: "" },
    { id: "summaryArticle", label: "아티클 요약", icon: "" },
    { id: "summaryQnA", label: "사고 확장 노트", icon: "" },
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
    <div className="flex overflow-x-auto border-b border-gray-200 dark:border-gray-700 mb-4 sm:mb-8 scrollbar-hide">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => handleTabClick(tab.id)}
          className={`flex-1 flex items-center gap-1 sm:gap-2 px-2 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-colors relative whitespace-nowrap flex-shrink-0 ${
            activeTab === tab.id
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          }`}
        >
          <span className=" sm:text-[18px] text-[16px] sm:inline text-center flex-1">
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default TabNavigation;
