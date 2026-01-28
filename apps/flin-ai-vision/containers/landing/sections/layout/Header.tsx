"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

import type { ReactNode } from "react";
import { ClickLogger } from "@/lib/amplitude";
import { HeroData } from "../hero/HeroSectionA";

export interface NavigationItem {
  label: string;
  href: string;
}

export interface Logo {
  text: string;
  icon?: ReactNode;
  href: string;
}

export interface Actions {
  login: string;
  getStarted: string;
}

export interface HeaderData {
  logo: Logo;
  navigation: NavigationItem[];
  actions: Actions;
}

interface HeaderProps {
  headerData: HeaderData;
  heroData: HeroData;
}

export default function Header({ headerData, heroData }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full backdrop-blur-lg transition-all duration-300 ${isScrolled ? "bg-background/80 shadow-sm" : "bg-transparent"}`}
    >
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex flex-1 items-center gap-2 font-bold">
          <Link href={headerData.logo.href}>
            <div className="h-[20px]">{headerData.logo.icon}</div>
          </Link>
        </div>
        <nav className="hidden flex-1 md:flex gap-8 justify-center items-center">
          {headerData.navigation.map((nav) => (
            <Link
              key={nav.href}
              href={nav.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ClickLogger
                eventName="header_click_navigation"
                eventOptions={{
                  navigation: nav.label,
                }}
              >
                {nav.label}
              </ClickLogger>
            </Link>
          ))}
        </nav>
        <div className="hidden flex-1 md:flex gap-4 items-center justify-end">
          <Link href={heroData.primaryCTAhref}>
            <ClickLogger
              eventName="header_section_click_cta"
              eventOptions={{
                action: "adoption",
              }}
            >
              <Button
                size="sm"
                className="rounded-full  dark:text-black bg-flin-dark-blue text-white font-[16px]"
              >
                {heroData.primaryCTA}
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </ClickLogger>
          </Link>
        </div>
        <div className="flex flex-1 items-center gap-4 md:hidden justify-end ">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden absolute top-16 inset-x-0 bg-background/95 backdrop-blur-lg border-b"
        >
          <div className="container py-4 flex flex-col gap-4 bg-white">
            {headerData.navigation.map((nav) => (
              <Link
                key={nav.href}
                href={nav.href}
                className="py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}

// 모바일 스티키 사전예약 버튼 - 전체 화면 기준 고정
export function MobileStickyReservationButton({
  heroData,
}: { heroData: HeroData }) {
  return (
    <div>
      <div className="h-[80px] md:hidden" />
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-[9999]">
        <Link href={heroData.primaryCTAhref}>
          <ClickLogger
            eventName="mobile_sticky_cta_click"
            eventOptions={{
              action: "reservation",
            }}
          >
            <Button
              size="lg"
              className="w-full rounded-full h-12 px-8 dark:text-black bg-flin-dark-blue text-white text-[16px]"
              variant="secondary"
              // className=" rounded-full bg-flin-dark-blue text-white font-semibold text-base shadow-lg hover:bg-flin-dark-blue/90 transition-all duration-200"
            >
              사전 예약하기
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </ClickLogger>
        </Link>
      </div>
    </div>
  );
}
