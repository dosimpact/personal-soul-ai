import TermsOfService from "@/containers/terms/terms-of-service";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "서비스 이용약관 | Flin AI",
  description: "Flin AI 서비스 이용약관 - 서비스 이용에 관한 권리, 의무 및 책임사항",
};

export default function TermsPage() {
  return <TermsOfService />;
}

