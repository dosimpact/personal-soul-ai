// lib/supabase/browser-client.ts
"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types/supabase.flin";

export const createSupabaseBrowserClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_FLIN_AI_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_FLIN_AI_SUPABASE_ANON_KEY!
  );
