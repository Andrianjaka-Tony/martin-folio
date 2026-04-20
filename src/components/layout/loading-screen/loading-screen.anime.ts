"use client";

import gsap from "gsap";

export function animateOutLoadingScreen(onComplete?: () => void) {
  gsap.to("#loading-screen", {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
    ease: "power4.inOut",
    duration: 1.2,
    onComplete,
  });
}
