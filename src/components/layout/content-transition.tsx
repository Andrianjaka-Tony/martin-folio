"use client";

import { usePageFadeIn } from "@/lib/page-transition";

export function ContentTransition({ children }: { children: React.ReactNode }) {
  usePageFadeIn();
  return <div id="content">{children}</div>;
}
