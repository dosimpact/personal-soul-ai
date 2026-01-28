import type { HeroData } from "../../../../containers/landing/sections/hero/HeroSection";
import type { HeaderData } from "../../../../containers/landing/sections/layout/Header";
import type { FooterData } from "../../../../containers/landing/sections/layout/Footer";
import type { FeaturesData } from "../../../../containers/landing/sections/content/FeaturesSection";
import type { LogosData } from "../../../../containers/landing/sections/content/LogosSection";
import type { Step } from "../../../../containers/landing/sections/content/HowItWorksSection";
import type { TestimonialsData } from "../../../../containers/landing/sections/content/TestimonialsSection";
import type { Plan } from "../../../../containers/landing/sections/info/pricing/PricingSection";
import type { FAQ } from "../../../../containers/landing/sections/info/faq/FAQSection";
import type { AdoptionData } from "../../../../containers/landing/sections/adoption/cta-email";
import type { CTAData } from "../../../../containers/landing/sections/conversion/CTASection";

// 타입 정의
export type Logo = LogosData;
export type Feature = FeaturesData;
export type FeaturesSectionData = FeaturesData;

// 메인 랜딩 데이터 스키마
export interface LandingData {
  headerData: HeaderData;
  heroData: HeroData;
  features: FeaturesData;
  steps: Step[];
  testimonials: TestimonialsData;
  monthlyPlans: Plan[];
  annualPlans: Plan[];
  faqs: FAQ[];
  adoptionData: AdoptionData;
  ctaData: CTAData;
  footerData: FooterData;
}
