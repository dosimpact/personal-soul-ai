import FlinSummary from "@/containers/landing/flin-summary-b/flin-summary";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flin AI",
  description: "Discover FLIN's amazing features and capabilities",
};

export default function LandingPage() {
  return <FlinSummary />;
}
