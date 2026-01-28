import Link from "next/link";
import { AdminCard } from "@/containers/admin-v2/elements/AdminCard";

export const metadata = {
  title: "Admin V2 - 대시보드",
  description: "Flin AI Admin V2 대시보드",
};

const DASHBOARD_CARDS = [
  {
    id: "prompt-management",
    title: "프롬프트 관리",
    description: "AI 프롬프트를 생성, 수정, 삭제할 수 있습니다.",
    href: "/admin-v2/prompt-management",
    icon: "💬",
    content: "프롬프트를 관리하고 최적화하세요",
  },
  {
    id: "curation-management",
    title: "수동 큐레이션 관리",
    description: "콘텐츠를 수동으로 큐레이션하고 관리할 수 있습니다.",
    href: "/admin-v2/curation-management",
    icon: "🅠",
    content: "콘텐츠 큐레이션을 관리하세요",
  },
] as const;

export default function AdminV2Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors duration-200">
          대시보드
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-200">
          Flin AI 관리자 대시보드에 오신 것을 환영합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DASHBOARD_CARDS.map((card) => (
          <Link key={card.id} href={card.href}>
            <AdminCard
              title={card.title}
              description={card.description}
              className="cursor-pointer hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{card.icon}</span>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {card.content}
                    </p>
                  </div>
                </div>
                <span className="text-gray-400 dark:text-gray-500">→</span>
              </div>
            </AdminCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
