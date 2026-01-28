"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClickLogger } from "@/lib/amplitude";
import Trans from "@/components/ui/Trans";

export interface HeroData {
  badge: string;
  title: string;
  description: string;
  primaryCTA: string;
  primaryCTAhref: string;
  secondaryCTA: string;
  secondaryCTAhref: string;
  features: string[];
  dashboardImageUrl: string;
  dashboardImageAlt: string;
}

interface HeroSectionProps {
  heroData: HeroData;
}

export default function HeroSection({ heroData }: HeroSectionProps) {
  return (
    <section
      id="hero-section"
      className="w-full pt-[60px] pb-10 overflow-hidden relative "
    >
      <div className="container px-4 md:px-6 relative">
        {/* <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" /> */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-[850px] mx-auto mb-6"
        >
          {/* 모바일 */}
          <Trans
            className={cn(
              "block md:hidden",
              "text-[36px] md:text-[3rem] mb-4 pointer-events-none",
              "whitespace-pre-wrap text-center font-bold text-flin-dark-blue",
              "[&>strong]:text-flin-green-2 [&>strong]:font-bold leading-[130%]",
              "[&>strong]:bg-gradient-to-t [&>strong]:from-[#3B51FF] [&>strong]:to-[#5EF72F] [&>strong]:bg-clip-text [&>strong]:text-transparent",
            )}
          >
            {heroData.title_mo}
          </Trans>
          {/* 데스크탑 */}
          <Trans
            className={cn(
              "hidden md:block",
              "text-[36px] md:text-[3rem] mb-4 pointer-events-none",
              "whitespace-pre-wrap text-center font-bold text-flin-dark-blue",
              "[&>strong]:text-flin-green-2 [&>strong]:font-bold leading-[130%]",
              "[&>strong]:bg-gradient-to-t [&>strong]:from-[#3B51FF] [&>strong]:to-[#5EF72F] [&>strong]:bg-clip-text [&>strong]:text-transparent",
            )}
          >
            {heroData.title}
          </Trans>

          <p className=" md:text-[1.25rem] text-muted-foreground  max-w-2xl mx-auto leading-[1.3]">
            {heroData.description}
          </p>
          <div className="h-[30px]" />
          <div className="flex flex-row flex-nowrap sm:flex-row gap-4 justify-center ">
            <Link href={heroData.primaryCTAhref}>
              <ClickLogger
                eventName="hero_section_click_cta"
                eventOptions={{
                  action: "adoption",
                }}
              >
                <Button
                  size="lg"
                  className="rounded-full h-12 px-8 dark:text-black bg-flin-dark-blue text-white text-[16px]"
                  variant="secondary"
                >
                  {heroData.primaryCTA}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </ClickLogger>
            </Link>

            <Link href={heroData.secondaryCTAhref}>
              <ClickLogger eventName="hero_section_click_cta_secondary">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full h-12 px-8 text-base"
                >
                  {heroData.secondaryCTA}
                </Button>
              </ClickLogger>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-4 mt-[56px] text-sm text-muted-foreground ">
            {heroData.features.map((feature) => (
              <div
                key={`hero-feature-${feature}`}
                className="flex items-center gap-1"
              >
                <Check className="size-4 text-primary" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative mx-auto max-w-5xl"
        >
          <div className="rounded-xl overflow-hidden shadow-xl border border-[#E6E6E6] bg-gradient-to-b from-background to-muted/20">
            <Image
              src={heroData.dashboardImageUrl}
              width={1280}
              height={720}
              alt={heroData.dashboardImageAlt}
              className="w-full h-auto"
              priority
            />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10" />
          </div>
          <div className="absolute -bottom-6 -right-6 -z-10 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 blur-3xl opacity-70" />
          <div className="absolute -top-6 -left-6 -z-10 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-secondary/30 to-primary/30 blur-3xl opacity-70" />
        </motion.div>
      </div>
    </section>
  );
}
