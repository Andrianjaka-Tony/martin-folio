"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";

export function useScrollStop(callback: () => void) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    let wasScrolling = false;

    lenis.on("scroll", ({ velocity }) => {
      if (Math.abs(velocity) > 0.1) {
        wasScrolling = true;
      } else if (wasScrolling) {
        wasScrolling = false;
        callback();
      }
    });

    return () => lenis.off("scroll", callback);
  }, [lenis, callback]);
}
