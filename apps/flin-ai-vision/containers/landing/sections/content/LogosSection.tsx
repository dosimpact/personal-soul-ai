"use client";

import Image from "next/image";

export interface Logo {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface LogosData {
  title: string;
  logos: Logo[];
}

interface LogosSectionProps {
  logosData: LogosData;
}

export default function LogosSection({ logosData }: LogosSectionProps) {
  return (
    <section id="LogosSection" className="w-full py-12 border-y bg-muted/30">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            {logosData.title}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 lg:gap-16">
            {logosData.logos.map((logo) => (
              <Image
                key={`logo-${logo.alt}`}
                src={logo.src}
                alt={logo.alt}
                width={logo.width || 120}
                height={logo.height || 60}
                className="h-8 w-auto opacity-70 grayscale transition-all hover:opacity-100 hover:grayscale-0"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
