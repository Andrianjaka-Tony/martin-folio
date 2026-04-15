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
export function SidebarLink({
  children,
  category,
  currentCategory,
  changeCategory,
}: SidebarLinkProps) {
  const ref = useRef(null);

  const id = `sidebar-link-${category}`;
  const selector = `#${id}`;
  const lineSelector = `#${id} div`;

  const isActive = category === currentCategory;
  const isFirstRender = useRef(true);

  // GSAP is the single source of truth for opacity and underline position
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      gsap.set(selector, { opacity: isActive ? 1 : 0.4 });
      gsap.set(lineSelector, { x: isActive ? "0%" : "-101%" });
      return;
    }

    gsap.killTweensOf([selector, lineSelector]);
    gsap.to(selector, { opacity: isActive ? 1 : 0.4, duration: 0.3, ease: "power2.inOut" });
    gsap.to(lineSelector, { x: isActive ? "0%" : "-101%", duration: 0.4, ease: "expo.inOut" });
  }, [isActive]);

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    if (!isActive) {
      changeCategory(category);
    }
  };

  const handleMouseEnter = () => {
    if (isActive) return;

    gsap.to(selector, { opacity: 1, duration: 0.4, ease: "expo.inOut" });
    gsap.killTweensOf(lineSelector);
    gsap.set(lineSelector, { x: "-101%" });
    gsap.to(lineSelector, { x: 0, duration: 0.4, ease: "expo.inOut" });
  };

  const handleMouseLeave = () => {
    if (isActive) return;

    gsap.to(selector, { opacity: 0.4, duration: 0.4, ease: "expo.inOut" });
    gsap.killTweensOf(lineSelector);
    gsap.to(lineSelector, { x: "101%", duration: 0.4, ease: "expo.inOut" });
  };

  return (
    <Link
      ref={ref}
      id={id}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      href="#"
      className="relative block pb-0.5 overflow-x-hidden"
    >
      {children}
      <div className="absolute bottom-0 left-0 w-full h-px bg-black" />
    </Link>
  );
}
