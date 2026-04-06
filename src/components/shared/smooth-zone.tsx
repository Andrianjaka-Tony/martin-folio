"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";

type SmoothZoneProps = {
  children: React.ReactNode;
  className?: string;
  options?: ConstructorParameters<typeof Lenis>[0];
};

export function SmoothZone({ children, className, options }: SmoothZoneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const lenis = new Lenis({
      duration: 0.8,
      ...options,
      wrapper: wrapperRef.current,
      content: wrapperRef.current,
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
    <div ref={wrapperRef} className={className}>
      {children}
    </div>
  );
}
