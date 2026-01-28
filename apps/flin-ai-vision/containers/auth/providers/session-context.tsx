"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import type { Session, User } from "@supabase/supabase-js";
import React, { useState, useLayoutEffect } from "react";

interface SessionContextType {
  session?: Session | null;
  user?: User | null;
  loading: boolean;
}

const SessionContext = React.createContext<SessionContextType>({
  session: null,
  user: null,
  loading: true,
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const supabase = createSupabaseBrowserClient();

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const user = session?.user;

  // Get initial session and listen to auth state change
  useLayoutEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const response = await supabase.auth.getSession();
      const session = response.data.session;

      setSession(session);
      setLoading(false);
    };

    getInitialSession();

    // Listen to auth state change
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setLoading(true);
      if (event === "SIGNED_OUT") {
        setSession(null);

        // 로그아웃 이벤트 시 리다이렉트
        if (window.location.pathname !== "/") {
          window.location.replace("/");
        }
      } else if (session) {
        setSession(session);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <SessionContext.Provider value={{ session, user, loading }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return React.useContext(SessionContext);
}
