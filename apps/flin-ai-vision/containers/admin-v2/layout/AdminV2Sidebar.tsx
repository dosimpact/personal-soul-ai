"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { AdminV2MenuItem } from "../types/admin-v2.types";
import { setActiveMenuItem } from "../utils/admin-v2.utils";

const menuItems: AdminV2MenuItem[] = [
  {
    id: "prompt-management",
    label: "프롬프트 관리",
    href: "/admin-v2/prompt-management",
    icon: "💬",
  },
  {
    id: "curation-management",
    label: "수동 큐레이션 관리",
    href: "/admin-v2/curation-management",
    icon: "🅠",
  },
];

export function AdminV2Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const activeMenuItems = setActiveMenuItem(menuItems, pathname);

  return (
    <aside
      className={cn(
        "bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <h1 className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
              Admin V2
            </h1>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors duration-200"
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>
      </div>

      <nav className="p-4">
        <ul className="space-y-2">
          {activeMenuItems.map((item) => (
            <li key={item.id}>
              <MenuItem item={item} collapsed={collapsed} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

interface MenuItemProps {
  item: AdminV2MenuItem;
  collapsed: boolean;
}

function MenuItem({ item, collapsed }: MenuItemProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <Link
        href={item.href}
        className={cn(
          "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200",
          item.active
            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
        )}
      >
        <span className="mr-3 text-lg">{item.icon}</span>
        {!collapsed && (
          <>
            <span className="flex-1">{item.label}</span>
            {hasChildren && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setExpanded(!expanded);
                }}
                className="ml-auto text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-200"
              >
                {expanded ? "▼" : "▶"}
              </button>
            )}
          </>
        )}
      </Link>

      {hasChildren && expanded && !collapsed && item.children && (
        <ul className="ml-6 mt-2 space-y-1">
          {item.children.map((child) => (
            <li key={child.id}>
              <Link
                href={child.href}
                className={cn(
                  "block px-3 py-2 rounded-md text-sm transition-colors duration-200",
                  child.active
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                )}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
