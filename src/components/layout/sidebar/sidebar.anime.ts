"use client";

import { View } from "@/components/layout/sidebar/sidebar.type";
import gsap from "gsap";

export function animateInSidebar(view: View) {
  const sidebarWidth = document.getElementById("all-projects-modal")?.offsetWidth ?? 0;
  const isMobile = window.innerWidth < 768;

  // On mobile the sidebar covers the full screen (z above the bottom-nav), so we
  // don't shrink the video list nor shift the video indicator — it stays put.
  if (!isMobile) {
    gsap.set("#video-list", { willChange: "width" });
    gsap.to("#video-list", {
      width: window.innerWidth - sidebarWidth,
      ease: "power4.inOut",
      duration: 1,
    });
    // Whichever indicator is on screen (video on /, photo on /photography).
    const indicator =
      document.getElementById("video-indicator-group") ??
      document.getElementById("photo-project-indicator");
    const indicatorRight = indicator?.getBoundingClientRect().right ?? 0;
    const sidebarLeft = window.innerWidth - sidebarWidth;
    const shift = indicatorRight - sidebarLeft + 16;
    gsap.to("#video-indicator-group, #photo-project-indicator", {
      x: -Math.max(0, shift),
      ease: "power4.inOut",
      duration: 1,
    });
  }

  // Start hidden so the reveal always plays: a close+category-reset can leave
  // these at opacity 1 while the modal is clipped away (the grid re-reveals its
  // cards on the reset), which would otherwise skip the entrance on reopen.
  gsap.set("#all-projects-modal .nav-item, #all-projects-modal .project-card", { opacity: 0 });

  gsap.to("#all-projects-modal", {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    ease: "power4.inOut",
    duration: 1,
  });
  gsap.to("#all-projects-modal .nav-item", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    stagger: 0.05,
    delay: 0.3,
  });
  gsap.to("#all-projects-modal .project-card", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    stagger: 0.1,
    delay: 0.3,
  });
  gsap.to("#all-projects-modal .modal-footer", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    delay: 0.7,
  });
}

export function animateOutSidebar(onComplete?: () => void) {
  const isMobile = window.innerWidth < 768;

  gsap.to(
    "#all-projects-modal .nav-item, #all-projects-modal .project-card, #all-projects-modal .modal-footer",
    {
      opacity: 0,
      duration: 0.3,
    },
  );
  // Mirror animateInSidebar: these were never touched on mobile, so leave them.
  if (!isMobile) {
    gsap.to("#video-list", {
      width: window.innerWidth,
      ease: "power3.inOut",
      duration: 0.8,
      onComplete: () => {
        gsap.set("#video-list", { clearProps: "width,willChange" });
      },
    });
    gsap.to("#video-indicator-group, #photo-project-indicator", {
      x: 0,
      ease: "power3.inOut",
      duration: 0.8,
    });
  }
  gsap.to("#all-projects-modal", {
    clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
    ease: "power3.inOut",
    duration: 0.8,
    onComplete: () => {
      gsap.set("#all-projects-modal .project-card", { opacity: 0 });
      onComplete?.();
    },
  });
}
