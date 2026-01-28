"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { useSession } from "../providers/session-context";
import { useCallback, useMemo } from "react";
import { isNil } from "es-toolkit/predicate";

// 로그인 상태 확인 및 로그아웃 함수 제공
export function useAuth() {
  const supabase = createSupabaseBrowserClient();
  const { user, loading } = useSession();

  const isLoggedIn = useMemo(() => {
    return !isNil(user);
  }, [user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase]);

  return { user, isLoggedIn, signOut, loading };
}
