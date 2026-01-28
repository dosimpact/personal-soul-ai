"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Code, Palette, Users, TrendingUp } from "lucide-react";
import Image from "next/image";

export interface Testimonial {
  quote: string;
  question: string;
  targets: string[];
  author: string;
  role: string;
  rating: number;
}

export interface TestimonialsData {
  badge: string;
  title: string;
  titleHighlight: string;
  description: string;
  descriptionHighlight: string;
  bottomCTA: {
    description: string;
    buttonText: string;
  };
  testimonials: Testimonial[];
}

interface TestimonialsSectionProps {
  testimonialsData: TestimonialsData;
}

export default function TestimonialsSection({
  testimonialsData,
}: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials-section"
      className="w-full pt-20 bg-gradient-to-b from-background to-muted/20"
    >
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center justify-center space-y-4 text-center mb-16"
        >
          <Badge
            className="bg-flin-dark-blue rounded-full px-4 py-1.5 text-sm font-medium text-primary-foreground"
            variant="secondary"
          >
            {testimonialsData.badge}
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold ">
            {testimonialsData.title}
            <br />
            <span className="text-flin-green-2">
              {testimonialsData.titleHighlight}
            </span>
          </h2>
          <p className="max-w-[800px] text-muted-foreground md:text-[1.125rem] leading-[1.3]">
            {testimonialsData.description}
            <br />
            {testimonialsData.descriptionHighlight}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col space-y-4 text-center mb-16"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 place-items-center">
            {testimonialsData?.testimonialsCardImgs.map((img) => (
              <Image
                key={img.alt}
                src={img.src}
                alt={img.alt}
                width={230}
                height={340}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
