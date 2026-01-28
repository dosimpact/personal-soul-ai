"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Trans from "@/components/ui/Trans";
import Link from "next/link";
import { ClickLogger } from "@/lib/amplitude";

export interface CTAData {
  title: string;
  description: string;
  primaryCTA: string;
  primaryCTAhref: string;
  secondaryCTA: string;
  secondaryCTAhref: string;
  disclaimer?: string;
}

interface CTASectionProps {
  ctaData: CTAData;
}

export default function CTASection({ ctaData }: CTASectionProps) {
  return (
    <section
      className="w-full py-20 md:py-32 bg-gradient-to-br from-[#37EB00] to-[#FFFFFF] 
    text-primary-foreground relative overflow-hidden"
    >
      <div className="container px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center justify-center space-y-6 text-center"
        >
          <h2 className="text-[30px] md:text-[36px] lg:text-[48px] font-bold text-flin-dark leading-[1.2]">
            <Trans>{ctaData.title}</Trans>
          </h2>
          <p className="mx-auto max-w-[700px] text-primary-foreground/80 md:text-xl text-flin-dark">
            {ctaData.description}
          </p>
          <div className="flex flex-row flex-nowrap sm:flex-row gap-4 mt-4">
            <Link href={ctaData.primaryCTAhref}>
              <ClickLogger
                eventName="cta_section_click_cta"
                eventOptions={{
                  action: "adoption",
                }}
              >
                <Button
                  size="lg"
                  variant="secondary"
                  className="rounded-full h-12 px-8 text-base"
                >
                  {ctaData.primaryCTA}
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </ClickLogger>
            </Link>
            <Link href={ctaData.secondaryCTAhref}>
              <ClickLogger eventName="cta_section_click_cta_secondary">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-flin-dark rounded-full h-12 px-8  bg-transparent border-flin-dark  hover:bg-white/10"
                >
                  {ctaData.secondaryCTA}
                </Button>
              </ClickLogger>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
