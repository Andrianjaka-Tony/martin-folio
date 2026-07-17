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
};

export function SmoothZone({ id, children, className, contentClassName, options }: SmoothZoneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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
      el.removeEventListener("wheel", stopPropagation);
    };
  }, []);

  return (
    <div ref={wrapperRef} id={id} className={className}>
      <div ref={contentRef} className={contentClassName}>
        {children}
      </div>
    </div>
  );
}
