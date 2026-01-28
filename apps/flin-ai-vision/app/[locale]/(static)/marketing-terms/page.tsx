import MarketingTerms from "@/containers/marketing-terms/marketing-terms";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "마케팅 정보 수집 및 이용동의 | Flin AI",
  description:
    "Flin AI 마케팅 정보 수집 및 이용동의 - 마케팅 정보 제공을 위한 개인정보 수집·이용 안내",
};

export default function MarketingTermsPage() {
  return <MarketingTerms />;
}

