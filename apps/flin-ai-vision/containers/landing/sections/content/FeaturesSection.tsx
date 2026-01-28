"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";
import Image from "next/image";
import { AuroraText } from "@/components/magicui/aurora-text";
import Trans from "@/components/ui/Trans";
import { PlaceHolderImage } from "../../constants";

export interface Feature {
  title: string;
  description: string;
  icon?: ReactNode;
  image?: string;
  imageAlt?: string;
}

export interface FeaturesData {
  titleBadge: string;
  title: string;
  featureList: Feature[];
}

interface FeaturesSectionProps {
  features: FeaturesData;
}

export default function FeaturesSection({ features }: FeaturesSectionProps) {
  const { titleBadge, title, featureList } = features;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <section id="features-section" className="w-full pt-20 relative">
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center justify-center space-y-4 text-center mb-6"
        >
          <Badge
            className="rounded-full px-4 py-1.5 text-sm font-medium"
            variant="secondary"
          >
            {titleBadge}
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            {title}
          </h2>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="space-y-8 flex flex-col gap-[20px] mt-[56px]"
        >
          {featureList?.map((feature, index) => (
            <motion.div key={`feature-${feature.title}`} variants={item}>
              <article className="">
                <div className="">
                  <div
                    className={
                      "flex flex-col md:flex-row gap-[40px] md:gap-[30px] xl:gap-[82px]"
                    }
                  >
                    <div className="shrink-[0.1] relative h-[500px] border border-gray-[#CCCCCC]">
                      <Image
                        src={feature.image || PlaceHolderImage}
                        alt={feature.imageAlt || "Placeholder"}
                        width={857}
                        height={500}
                        className="object-cover w-full h-full"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        quality={100}
                      />
                      {/* <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" /> */}
                    </div>

                    <div
                      className={
                        "shrink-[0.9] flex flex-col justify-center max-w-[450px]"
                      }
                    >
                      <h3 className="text-[40px] md:text-[40px] font-bold mb-4 leading-tight">
                        <Trans>{feature.title}</Trans>
                      </h3>
                      <p className="text-foreground text-[16px] leading-relaxed">
                        <Trans>{feature.description}</Trans>
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
