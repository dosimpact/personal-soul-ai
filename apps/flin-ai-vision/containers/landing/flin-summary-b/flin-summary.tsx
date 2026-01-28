"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useLandingData } from "./hooks/useLandingData";
import Header, {
  MobileStickyReservationButton,
} from "@/containers/landing/sections/layout/Header";
import HeroSection from "@/containers/landing/sections/hero/HeroSectionB";
import FeaturesSection from "@/containers/landing/sections/content/FeaturesSection";
import TestimonialsSection from "@/containers/landing/sections/content/TestimonialsSection";
import CTASection from "@/containers/landing/sections/conversion/CTASection";
import { ImpressionLogger } from "@/lib/amplitude";

export default function FlinSummary() {
  const initialData = useLandingData();
  const { setTheme } = useTheme();

  const [landingData] = useState(initialData);

  // 다크모드 비활성화 - 페이지 로드 시 라이트 모드로 강제 설정
  useEffect(() => {
    setTheme("light");
  }, [setTheme]);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header
        headerData={landingData.headerData}
        heroData={landingData.heroData}
      />
      <main className="flex-1">
        <ImpressionLogger eventName="hero_section_view">
          <HeroSection heroData={landingData.heroData} />
        </ImpressionLogger>

        <ImpressionLogger eventName="features_section_view">
          <FeaturesSection features={landingData.features} />
        </ImpressionLogger>

        <ImpressionLogger eventName="testimonials_section_view">
          <TestimonialsSection testimonialsData={landingData.testimonials} />
        </ImpressionLogger>

        <ImpressionLogger eventName="cta_section_view">
          <CTASection ctaData={landingData.ctaData} />
        </ImpressionLogger>
      </main>

      {/* 모바일 스티키 사전예약 버튼 */}
      <MobileStickyReservationButton heroData={landingData.heroData} />
    </div>
  );
}
