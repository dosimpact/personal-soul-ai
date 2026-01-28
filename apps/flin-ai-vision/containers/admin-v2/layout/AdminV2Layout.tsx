"use client";

import { AdminV2Sidebar } from "./AdminV2Sidebar";
import { AdminV2Header } from "./AdminV2Header";

interface AdminV2LayoutProps {
  children: React.ReactNode;
}

export function AdminV2Layout({ children }: AdminV2LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <AdminV2Header />
      <div className="flex">
        <AdminV2Sidebar />
        <main className="flex-1 p-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
          {children}
        </main>
      </div>
    </div>
  );
}
