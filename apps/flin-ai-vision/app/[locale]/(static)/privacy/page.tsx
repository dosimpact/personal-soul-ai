import PrivacyPolicy from "@/containers/privacy/privacy-policy";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 | Flin AI",
  description:
    "Flin AI 개인정보처리방침 - 개인정보 수집, 이용, 보관에 대한 안내",
};

export default function PrivacyPage() {
  return <PrivacyPolicy />;
}
