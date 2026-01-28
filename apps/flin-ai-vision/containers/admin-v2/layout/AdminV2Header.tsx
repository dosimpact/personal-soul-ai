"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { generateBreadcrumbs } from "../utils/admin-v2.utils";
import { ModeToggle } from "@/components/theme/theme-toggle";
import { AdminAuthModal } from "@/containers/auth/components/modal/admin-auth-modal";

interface AdminV2HeaderProps {
  className?: string;
}

export function AdminV2Header({ className }: AdminV2HeaderProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // 실제 구현에서는 usePathname을 사용하여 현재 경로를 가져와야 함
  const currentPath = "/admin-v2";
  const breadcrumbs = generateBreadcrumbs(currentPath);

  return (
    <header
      className={cn(
        "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 transition-colors duration-200",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
            Flin AI Admin
          </h1>

          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2">
            {breadcrumbs.map((breadcrumb, index) => (
              <div key={breadcrumb.href} className="flex items-center">
                {index > 0 && (
                  <span className="mx-2 text-gray-400 dark:text-gray-500 transition-colors duration-200">
                    /
                  </span>
                )}
                <a
                  href={breadcrumb.href}
                  className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors duration-200"
                >
                  {breadcrumb.label}
                </a>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <ModeToggle />

          <AdminAuthModal />
        </div>
      </div>
    </header>
  );
}
