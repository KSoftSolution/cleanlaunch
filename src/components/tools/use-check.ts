"use client";

import { useEffect, useRef, useState } from "react";
import type { CheckName, CheckResponse, Reports } from "@/lib/tools/checks";

type State<K extends CheckName> = { status: "idle" | "loading" } | { status: "error"; error: string } | { status: "done"; report: Reports[K] };

/** Runs one server check at a time; a newer run or leaving the page cancels the older one. */
export function useCheck<K extends CheckName>(check: K) {
  const [state, setState] = useState<State<K>>({ status: "idle" });
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function run(query: string) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/tools/${check}?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
      const body = (await res.json()) as CheckResponse<K>;
      if (controller.signal.aborted) return;
      setState(body.ok ? { status: "done", report: body.report } : { status: "error", error: body.error });
    } catch {
      if (!controller.signal.aborted) setState({ status: "error", error: "We couldn't reach the checker. Check your connection and try again." });
    }
  }

  return { state, run };
}
