"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import { useEffect, useState } from "react";

interface AnonymousAuthState {
  isLoading: boolean;
  error: Error | null;
  session: any | null;
}

// 악명 로그인 예제
export function useAnonymousAuth() {
  const supabase = createSupabaseBrowserClient();

  const [state, setState] = useState<AnonymousAuthState>({
    isLoading: true,
    error: null,
    session: null,
  });

  const signInAnonymously = async () => {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      const ipData = await response.json();

      setState((prev) => ({ ...prev, isLoading: true }));
      const { data, error } = await supabase.auth.signInAnonymously({
        options: {
          data: {
            name: "익명의 유저",
            full_name: ipData?.ip,
          },
        },
      });

      if (error) throw error;

      setState((prev) => ({
        ...prev,
        session: data.session,
        error: null,
      }));

      return data;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error as Error,
      }));
      throw error;
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // 세션 상태 확인
  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) throw error;

        setState((prev) => ({
          ...prev,
          session,
          error: null,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error as Error,
        }));
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    checkSession();
  }, []);

  return {
    ...state,
    signInAnonymously,
  };
}
