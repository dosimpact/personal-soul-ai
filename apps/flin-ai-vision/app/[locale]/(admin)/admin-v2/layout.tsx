import { getIsAdmin } from "@/actions/flin-ai-supabase/auth.action";
import { AdminV2Layout } from "@/containers/admin-v2/layout/AdminV2Layout";
import { AdminAuthModal } from "@/containers/auth/components/modal/admin-auth-modal";
import { notFound } from "next/navigation";

export default async function AdminV2LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAdmin = await getIsAdmin();

  if (!isAdmin) {
    if (process.env.IS_ADMIN_MODE === "1")
      return (
        <div className="flex flex-col gap-4 justify-center items-center h-screen">
          <h1 className="text-2xl font-bold">Flin AI Admin</h1>
          <AdminAuthModal />
          <div className="text-sm text-gray-500">
            <p className="text-gray-500">
              권한 신청 및 로그인을 먼저 해주세요.
            </p>
          </div>
          <div className="text-sm text-gray-500">
            <p>Flin AI Admin is a platform for managing Flin AI.</p>
            <p>Please login to continue.</p>
          </div>
        </div>
      );

    notFound();
  }

  return <AdminV2Layout>{children}</AdminV2Layout>;
}

export const dynamic = "force-dynamic";
