"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import type { ReactNode } from "react";
import { FlinLogoOld } from "../icons/flin";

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

const headerData: {
  logo: HeaderData["logo"];
} = {
  logo: {
    text: "Flin AI ",
    icon: <FlinLogoOld size={21} />,
    href: "/",
  },
};

export default function PureHeader() {
  const [isScrolled, setIsScrolled] = useState(false);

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
      className={`h-16 sticky top-0 z-50 w-full backdrop-blur-lg transition-all duration-300 ${isScrolled ? "bg-background/80 shadow-sm" : "bg-transparent"}`}
    >
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex flex-1 items-center gap-2 font-bold justify-center">
          <Link href={headerData.logo.href}>
            <div className="h-[20px]">{headerData.logo.icon}</div>
          </Link>
        </div>
      </div>
    </header>
  );
}
