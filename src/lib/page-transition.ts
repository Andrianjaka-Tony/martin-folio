"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const DURATION = 0.4;
const EASE = "power3.out";

// Exposed so chrome outside #content (the bottom-nav indicator) can fade on the
// exact same timing as the page.
export const TRANSITION_DURATION = DURATION;
export const TRANSITION_EASE = EASE;

// Shared across hook instances so a transition can't be triggered twice at once.
let navigating = false;

// Notified when a transition starts, so fixed chrome can fade out in sync.
const navStartListeners = new Set<() => void>();
export function onNavigationStart(cb: () => void): () => void {
  navStartListeners.add(cb);
  return () => {
    navStartListeners.delete(cb);
  };
}

// Fades #content out, navigates, then usePageFadeIn fades it back in on arrival.
export function usePageTransition() {
  const router = useRouter();

  const run = useCallback((navigate: () => void) => {
    if (navigating) return;
    navigating = true;
    navStartListeners.forEach((cb) => cb());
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
