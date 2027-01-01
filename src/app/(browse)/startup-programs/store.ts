"use client";

import { useSyncExternalStore } from "react";
import { getProgram } from "@/lib/programs-data";
import { createClient } from "@/lib/supabase/client";

/**
 * Where a founder stands with each program.
 * - Guests: kept in this browser, never sent anywhere.
 * - Signed in: kept in the account (RLS: own rows only). Progress made before signing in is moved there once.
 * Anything read back is untrusted: unknown programs and statuses are dropped.
 */
export const STATUSES = ["opened", "applied", "approved", "rejected"] as const;
export type Status = (typeof STATUSES)[number];
type Map = Readonly<Partial<Record<string, Status>>>;
type State = { status: Map; userId: string | null; error: string | null };

const KEY = "cl:programs:v1";
const EMPTY: State = { status: {}, userId: null, error: null };
let cache: State | null = null;
const listeners = new Set<() => void>();

const clean = (entries: [string, unknown][]): Map =>
  Object.fromEntries(entries.filter(([slug, s]) => getProgram(slug) && STATUSES.includes(s as Status))) as Map;

function readLocal(): Map {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    return data && typeof data === "object" ? clean(Object.entries(data)) : {};
  } catch {
    return {}; // storage blocked or broken: start fresh
  }
}

function writeLocal(status: Map) {
  try {
    if (Object.keys(status).length) window.localStorage.setItem(KEY, JSON.stringify(status));
    else window.localStorage.removeItem(KEY);
  } catch {
    // full or blocked storage: this visit still works from memory
  }
}

function read(): State {
  return (cache ??= { ...EMPTY, status: readLocal() });
}

function set(next: State) {
  cache = next;
  if (!next.userId) writeLocal(next.status);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && !read().userId) {
      cache = { ...read(), status: readLocal() };
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Before hydration (and on the server) everything reads as empty, so the markup matches. */
export const useProgramState = () => useSyncExternalStore(subscribe, read, () => EMPTY);

let loading: string | null = null;

/** Follow sign-in and sign-out. Until migration 0046 has run, progress simply stays in this browser. */
export async function syncAccount(userId: string | null) {
  if (read().userId === userId || loading === userId) return;
  if (!userId) return set({ ...EMPTY, status: readLocal() });
  loading = userId;
  try {
    const db = createClient().from("program_applications");
    const { data, error } = await db.select("program, status").limit(200);
    if (error) throw error;
    const saved = clean((data ?? []).map((r) => [r.program as string, r.status]));
    const guest = Object.entries(read().status).filter(([slug]) => !saved[slug]);
    if (guest.length) {
      const { error: moved } = await createClient().from("program_applications").upsert(guest.map(([program, status]) => ({ user_id: userId, program, status })), { onConflict: "user_id,program", ignoreDuplicates: true });
      if (moved) throw moved;
    }
    writeLocal({}); // now in the account: the next person on this computer must not see it
    set({ status: { ...Object.fromEntries(guest), ...saved }, userId, error: null });
  } catch (e) {
    const missing = (e as { code?: string }).code === "PGRST205";
    if (!missing) set({ ...read(), error: "Could not load your saved list. Showing what is in this browser." });
  } finally {
    loading = null;
  }
}

/** Set or clear a program's status. Shown at once, and put back if saving fails. */
export async function setStatus(slug: string, next: Status | null) {
  const before = read();
  const old = before.status[slug];
  if (old === (next ?? undefined)) return;
  const status = { ...before.status };
  if (next) status[slug] = next;
  else delete status[slug];
  set({ ...before, status, error: null });
  if (!before.userId) return;

  const db = createClient().from("program_applications");
  const { error } = next
    ? await db.upsert({ user_id: before.userId, program: slug, status: next }, { onConflict: "user_id,program" })
    : await db.delete().eq("user_id", before.userId).eq("program", slug);
  const now = read();
  if (error && now.userId === before.userId && now.status[slug] === (next ?? undefined)) {
    const restored = { ...now.status };
    if (old) restored[slug] = old;
    else delete restored[slug];
    set({ ...now, status: restored, error: "Could not save that. Please try again." });
  }
}
