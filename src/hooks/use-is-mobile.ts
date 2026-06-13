"use client";

import { useEffect, useState } from "react";

// Mobile = below Tailwind's md breakpoint (768px). Used where a CSS-only
// responsive variant isn't enough (e.g. swapping the player for a modal).
export function useIsMobile(query = "(max-width: 767px)") {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return isMobile;
}
