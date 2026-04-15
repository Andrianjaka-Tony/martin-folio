"use client";

import gsap from "gsap";

export function animateInSidebar() {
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
  gsap.to(
    "#all-projects-modal .nav-item, #all-projects-modal .project-card, #all-projects-modal .modal-footer",
    {
      opacity: 0,
      duration: 0.3,
    },
  );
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
