"use client";

import Link from "next/link";
import { MouseEvent, ReactNode, useEffect, useRef } from "react";

import gsap from "gsap";

import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

type SidebarLinkProps = {
  children: ReactNode;
  category: SidebarCategory;
  currentCategory: SidebarCategory;
  changeCategory: (category: SidebarCategory) => void;
};
// Refs only — never CSS selectors: category names can contain spaces (the
// admin allows them), which silently break `#sidebar-link-<name>` selectors
// and leave the underline stuck visible.
export function SidebarLink({
  children,
  category,
  currentCategory,
  changeCategory,
}: SidebarLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const isActive = category === currentCategory;
  const isFirstRender = useRef(true);

  // GSAP is the single source of truth for opacity and underline position
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      gsap.set(linkRef.current, { opacity: isActive ? 1 : 0.4 });
      gsap.set(lineRef.current, { x: isActive ? "0%" : "-101%" });
      return;
    }

    gsap.killTweensOf([linkRef.current, lineRef.current]);
    gsap.to(linkRef.current, { opacity: isActive ? 1 : 0.4, duration: 0.3, ease: "power2.inOut" });
    gsap.to(lineRef.current, { x: isActive ? "0%" : "-101%", duration: 0.4, ease: "expo.inOut" });
  }, [isActive]);

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    if (!isActive) {
      changeCategory(category);
    }
  };

  const handleMouseEnter = () => {
    if (isActive) return;

    gsap.to(linkRef.current, { opacity: 1, duration: 0.4, ease: "expo.inOut" });
    gsap.killTweensOf(lineRef.current);
    gsap.set(lineRef.current, { x: "-101%" });
    gsap.to(lineRef.current, { x: 0, duration: 0.4, ease: "expo.inOut" });
  };

  const handleMouseLeave = () => {
    if (isActive) return;

    gsap.to(linkRef.current, { opacity: 0.4, duration: 0.4, ease: "expo.inOut" });
    gsap.killTweensOf(lineRef.current);
    gsap.to(lineRef.current, { x: "101%", duration: 0.4, ease: "expo.inOut" });
  };

  return (
    <Link
      ref={linkRef}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      href="#"
      className="relative block pb-0.5 overflow-x-hidden"
    >
      {children}
      {/* Hidden before hydration: GSAP takes over from this initial state. */}
      <div
        ref={lineRef}
        className="absolute bottom-0 left-0 w-full h-px bg-black"
        style={{ transform: "translateX(-101%)" }}
      />
    </Link>
  );
}
