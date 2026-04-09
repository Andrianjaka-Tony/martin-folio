"use client";

import Link from "next/link";
import { MouseEvent, ReactNode, useRef } from "react";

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

  const opacity = isActive ? 1 : 0.4;

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    if (!isActive) {
      changeCategory(category);
    }
  };

  const handleMouseEnter = () => {
    if (isActive) return;

    gsap.to(selector, {
      opacity: 1,
      duration: 0.4,
      ease: "expo.inOut",
    });

    gsap.set(lineSelector, { x: "-101%" });
    gsap.killTweensOf(lineSelector);
    gsap.to(lineSelector, {
      x: 0,
      duration: 0.4,
      ease: "expo.inOut",
    });
  };

  const handleMouseLeave = () => {
    if (isActive) return;

    gsap.to(selector, {
      opacity: 0.4,
      duration: 0.4,
      ease: "expo.inOut",
    });

    gsap.killTweensOf(lineSelector);
    gsap.to(lineSelector, {
      x: "101%",
      duration: 0.4,
      ease: "expo.inOut",
    });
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
      style={{ opacity }}
    >
      {children}
      <div
        className="absolute bottom-0 left-0 w-full h-px bg-black"
        style={{ transform: `translateX(${isActive ? "0%" : "-101%"})` }}
      />
    </Link>
  );
}
