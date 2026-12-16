"use client";
import { createBrowserClient } from "@supabase/ssr";

// True when the Supabase environment variables are present (set in Netlify).
export const SUPABASE_CONFIGURED = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Never throws: with missing env it returns a placeholder client (queries fail
// gracefully) so pages can render a friendly setup notice instead of crashing.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key"
  );
}
