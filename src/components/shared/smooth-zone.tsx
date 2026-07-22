"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";

type SmoothZoneProps = {
  children: React.ReactNode;
  id?: string;
  className?: string;
  // Padding must live here, not on the wrapper: mobile Safari doesn't count a
  // scroll container's own padding-bottom as scrollable area, and Lenis
  // measures the content element.
  contentClassName?: string;
  options?: ConstructorParameters<typeof Lenis>[0];
  // Bump this to snap the scroll back to the top (the zone isn't remounted
  // when the sidebar closes, so its scroll would otherwise persist).
  resetSignal?: number;
};

export function SmoothZone({
  id,
  children,
  className,
  contentClassName,
  options,
  resetSignal,
}: SmoothZoneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!wrapperRef.current || !contentRef.current) return;

    // content must be a separate inner element: Lenis's autoResize observes
    // it, so the scroll limit follows the grid when it fills in after the
    // async content.json fetch (wrapper === content froze the limit at 0).
    const lenis = new Lenis({
      duration: 0.8,
      ...options,
      wrapper: wrapperRef.current,
      content: contentRef.current,
    });
    lenisRef.current = lenis;

    let raf: number;
    const animate = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    const el = wrapperRef.current;
    const stopPropagation = (e: WheelEvent) => e.stopPropagation();
    el.addEventListener("wheel", stopPropagation);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
      el.removeEventListener("wheel", stopPropagation);
    };
  }, []);

  useEffect(() => {
    if (resetSignal === undefined) return;
    lenisRef.current?.scrollTo(0, { immediate: true });
    if (wrapperRef.current) wrapperRef.current.scrollTop = 0;
  }, [resetSignal]);

  return (
    <div ref={wrapperRef} id={id} className={className}>
      <div ref={contentRef} className={contentClassName}>
        {children}
      </div>
    </div>
  );
}
