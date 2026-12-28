"use client";
import { createClient } from "@/lib/supabase/client";

export const MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === "1";
type Result = { ok: true } | { ok: false; message: string };

/** Calls a Postgres status-transition function. In mock mode it just succeeds. */
export async function rpc(name: string, args: Record<string, unknown>): Promise<Result> {
  if (MOCK) return { ok: true };
  const { error } = await createClient().rpc(name, args);
  return error ? { ok: false, message: error.message } : { ok: true };
}
