// components/auth-modal.tsx
"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import useHydrate from "@/components/hooks/use-hydrate";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { useTheme } from "next-themes";
import { DotLoader } from "react-spinners";
import { useSession } from "../../../../../../containers/auth/providers/session-context";
import { createCurrentPageRedirectUrl } from "@/lib/utils/auth";

type AuthHeaderProps = {};

export function AuthModal({}: AuthHeaderProps) {
  const { theme } = useTheme();
  const { user } = useSession();
  const isHydrate = useHydrate();
  const supabase = createSupabaseBrowserClient();
  const isLogin = user?.email;

  const redirectTo = createCurrentPageRedirectUrl();

  // without auth-ui
  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (!isHydrate) return <DotLoader color={"white"} size={16} />;

  return (
    <Dialog>
      {!isLogin && (
        <DialogTrigger asChild>
          <Button variant="outline">
            <div className="font-bold text-[16px] cursor-pointer">Login</div>
          </Button>
        </DialogTrigger>
      )}
      {isLogin && (
        <Button onClick={handleLogout}>
          <div className="font-bold text-[16px] cursor-pointer">Logout</div>
          <div>({user?.email})</div>
        </Button>
      )}

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Welcome</DialogTitle>
          <DialogDescription>Login completed in 3 seconds!</DialogDescription>
          <Auth
            redirectTo={redirectTo}
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
            }}
            onlyThirdPartyProviders
            providers={["google", "kakao"]}
            theme={theme}
          />
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
