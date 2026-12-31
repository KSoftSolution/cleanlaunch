"use client";

import { createContext } from "react";
import type { SeoReport } from "@/lib/tools/checks";

/** What the banner's computer shows: its example, a check that is running, or the result of the last one. */
export type Scan = { phase: "idle" | "busy" } | { phase: "done"; report: SeoReport };
export const ScanContext = createContext<Scan>({ phase: "idle" });
