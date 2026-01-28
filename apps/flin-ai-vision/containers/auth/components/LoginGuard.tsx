import { verifyAuthentication } from "@/actions/flin-ai-supabase/auth.action";

//
export async function LoginGuard({ children }: { children: React.ReactNode }) {
  await verifyAuthentication({
    redirectUrlWhenLoggedOut: "/",
  });

  return <>{children}</>;
}
