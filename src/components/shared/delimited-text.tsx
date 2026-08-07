"use client";

import { ReactNode, useLayoutEffect, useRef } from "react";

type Props = {
  children?: ReactNode;
  className?: string;
};

// Corner brackets sit at the box edges. With centered text that wraps onto
// several non-full lines, a plain `w-fit + max-width` box stays as wide as the
// max-width while the lines are narrower — leaving big gaps between the text
// and the corners. There's no pure-CSS way to shrink a centered multi-line
// box to its widest line, so we measure the rendered line boxes (via a Range,
// which yields one rect per line) and pin the width to the widest one. The
// corners then hug the text whether it's one line or two.
export function DelimitedText({ children, className }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const content = contentRef.current;
    if (!box || !content) return;

    const measure = () => {
      // Clear our pin so max-width governs the natural wrapping again.
      const prev = box.style.width;
      box.style.width = "";
      const range = document.createRange();
      range.selectNodeContents(content);
      let widest = 0;
      for (const rect of range.getClientRects()) widest = Math.max(widest, rect.width);
      range.detach();
      // Nothing to measure (hidden mid-transition): keep the previous pin rather
      // than leaving the box expanded to its max-width.
      if (!widest) {
        box.style.width = prev;
        return;
      }
      const cs = getComputedStyle(box);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      box.style.width = `${Math.ceil(widest) + padX}px`;
    };

    measure();
    // Re-measure once the web font swaps in (glyph widths change).
    document.fonts?.ready.then(measure).catch(() => {});

    // Only on a real WIDTH change: mobile browsers fire `resize` on URL-bar
    // show/hide (height only) during scroll, which retriggered the measurement
    // and made the box visibly jump.
    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [children]);

  return (
    <div
      className={`relative w-fit max-w-full leading-none px-1 py-0.75 ${className ?? ""}`}
      ref={boxRef}
    >
      <span ref={contentRef} className="cursor-pointer! block translate-y-[0.7px]">
        {children}
      </span>
      {/* Hairline trick: sub-1px borders get rounded away on some DPR/width
          combos (visible on iPhone Pro models). A 1px border on a double-size
          span scaled down 50% renders the same half-pixel line reliably. */}
      <span className="absolute top-0 left-0 h-2 w-3 border-t border-l border-inherit scale-50 origin-top-left" />
      <span className="absolute bottom-0 left-0 h-2 w-3 border-b border-l border-inherit scale-50 origin-bottom-left" />
      <span className="absolute top-0 right-0 h-2 w-3 border-t border-r border-inherit scale-50 origin-top-right" />
      <span className="absolute bottom-0 right-0 h-2 w-3 border-b border-r border-inherit scale-50 origin-bottom-right" />
    </div>
  );
}
