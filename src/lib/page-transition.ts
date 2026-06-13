"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const DURATION = 0.4;
const EASE = "power3.out";

// Shared across hook instances so a transition can't be triggered twice at once.
let navigating = false;

// Fades #content out, navigates, then usePageFadeIn fades it back in on arrival.
export function usePageTransition() {
  const router = useRouter();

  const run = useCallback((navigate: () => void) => {
    if (navigating) return;
    navigating = true;
    gsap.to("#content", {
      opacity: 0,
      duration: DURATION,
      ease: EASE,
      onComplete: navigate,
    });
  }, []);

  const push = useCallback((href: string) => run(() => router.push(href)), [router, run]);
  const back = useCallback(() => run(() => router.back()), [router, run]);

  return { push, back };
}

// Fades #content back in on every route change — covers push, back, and the
// browser's back/forward buttons. Mounted once around the page content.
export function usePageFadeIn() {
  const pathname = usePathname();
  const isFirst = useRef(true);

  useLayoutEffect(() => {
    navigating = false;
    if (isFirst.current) {
      isFirst.current = false;
      gsap.set("#content", { opacity: 1 });
      return;
    }
    gsap.to("#content", { opacity: 1, duration: DURATION, ease: EASE });
  }, [pathname]);
}
