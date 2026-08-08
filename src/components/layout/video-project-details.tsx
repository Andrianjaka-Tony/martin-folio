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
  const isFirst = useRef(true);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const items = gsap.utils.toArray<HTMLElement>("[data-detail]", container);
    gsap.killTweensOf([container, ...items]);

    if (open) {
      // Entrance: clip-path reveals, then the credits stagger in.
      gsap.fromTo(
        container,
        { clipPath: "inset(100% 0% 0% 0%)", opacity: 0 },
        { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.6, ease: "power3.inOut" },
      );
      gsap.fromTo(
        items,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.2, ease: "power2.out" },
      );
    } else if (!isFirst.current) {
      // Close: same timings as the entrance, but clip-path and the text fade
      // start TOGETHER (at t=0) instead of reversing the sequence — which
      // played the blocks out one by one and only then closed the clip-path.
      gsap.to(items, {
        opacity: 0,
        y: 12,
        duration: 0.4,
        stagger: {
          each: 0.05,
          from: "end",
        },
        ease: "power2.out",
      });
      gsap.to(container, {
        clipPath: "inset(100% 0% 0% 0%)",
        opacity: 0,
        duration: 0.6,
        ease: "power3.inOut",
      });
    }
    isFirst.current = false;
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
