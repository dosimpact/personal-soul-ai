"use client"

import { AdminLoading } from "@/containers/admin-v2/elements/AdminLoading"

export default function PromptManagementLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <AdminLoading loading={true} error={undefined} retry={() => {}} />
    </div>
  )
} 