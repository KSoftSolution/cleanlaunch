"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolSlug } from "@/lib/tools/registry";

/** Each tool is its own chunk: a visitor downloads only the one they open. Still prerendered to HTML. */
const COMPONENTS: Record<ToolSlug, ComponentType> = {
  "website-checker": dynamic(() => import("./website-checker")),
  "link-preview-checker": dynamic(() => import("./link-preview-checker")),
  "redirect-checker": dynamic(() => import("./redirect-checker")),
  "email-domain-checker": dynamic(() => import("./email-domain-checker")),
  "meta-tag-generator": dynamic(() => import("./meta-tag-generator")),
  "robots-txt-generator": dynamic(() => import("./robots-txt-generator")),
  "llms-txt-generator": dynamic(() => import("./llms-txt-generator")),
  "faq-schema-generator": dynamic(() => import("./faq-schema-generator")),
  "utm-link-builder": dynamic(() => import("./utm-link-builder")),
  "copy-checker": dynamic(() => import("./copy-checker")),
  "launch-checklist": dynamic(() => import("./launch-checklist")),
};

export function ToolRunner({ slug }: { slug: ToolSlug }) {
  const Tool = COMPONENTS[slug];
  return <Tool />;
}
