"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// Mobile-only "Scroll" hint centered on screen, fading out on the first scroll
// gesture (swipe / wheel). Purely indicative — pointer-events-none.
export function ScrollHint() {
  const ref = useRef<HTMLDivElement>(null);
  const dismissed = useRef(false);

  useEffect(() => {
    const dismiss = () => {
      if (dismissed.current) return;
      dismissed.current = true;
      gsap.to(ref.current, {
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
          gsap.set(ref.current, { display: "none" });
        },
      });
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("wheel", dismiss);
    };
    window.addEventListener("touchmove", dismiss, { passive: true });
    window.addEventListener("wheel", dismiss, { passive: true });
    return () => {
      window.removeEventListener("touchmove", dismiss);
      window.removeEventListener("wheel", dismiss);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="md:hidden pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
    >
      <span className="text-white/30 text-xs uppercase tracking-tight">Scroll</span>
    </div>
  );
}
