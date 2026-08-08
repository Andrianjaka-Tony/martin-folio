"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { X } from "lucide-react";
import { Detail } from "@/types/project.type";

type Props = {
  details: Detail[];
  open: boolean;
  onClose?: () => void;
};

export function VideoProjectDetails({ details, open, onClose }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Rebuild the timeline whenever the details change (e.g. the displayed video switches).
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-detail]", containerRef.current);

      tlRef.current = gsap
        .timeline({ paused: true })
        .fromTo(
          containerRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.6, ease: "power3.inOut" },
        )
        .fromTo(
          items,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" },
          "-=0.3",
        );

      // Keep the panel in sync if details swap while it is already open.
      if (openRef.current) tlRef.current.progress(1);
    }, containerRef);

    return () => ctx.revert();
  }, [details]);

  useLayoutEffect(() => {
    if (open) tlRef.current?.play();
    else tlRef.current?.reverse();
  }, [open]);

  return (
    <div
      ref={containerRef}
      style={{ opacity: 0, clipPath: "inset(100% 0% 0% 0%)" }}
      // Long credit lists would otherwise run past the viewport: cap the height
      // and scroll inside. stopPropagation on wheel/touch keeps that scroll
      // local — the home listens for wheel/swipe on window to change video.
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className={`absolute bottom-full left-0 w-full max-h-[60vh] overflow-y-auto overscroll-contain bg-white/10 backgrop-blured flex flex-col gap-4 p-4 pb-8 transition-colors duration-200 group-hover:bg-white/20 ${
        open ? "" : "pointer-events-none"
      }`}
    >
      {onClose && (
        <button
          type="button"
          aria-label="Fermer"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          // absolute so it never takes a flex slot / shifts the credits.
          className="absolute top-3 right-3 z-10 cursor-pointer!"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1} />
        </button>
      )}
      {details.map((detail, i) => (
        <div key={`${detail.title}-${i}`} data-detail className="flex flex-col">
          <p className="text-sm uppercase tracking-tight">{detail.title}</p>
          <p className="text-white/50 normal-case -mt-0.5">{detail.content}</p>
        </div>
      ))}
    </div>
  );
}
