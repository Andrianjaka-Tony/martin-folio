"use client";

import Link from "next/link";
import { MouseEvent, ReactNode, useRef } from "react";

import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import gsap from "gsap";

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
    gsap.to(lineSelector, {
      scaleX: 1,
      duration: 0.4,
      ease: "expo.inOut",
      onComplete: () => {
        gsap.set(lineSelector, { transformOrigin: "right" });
      },
    });
  };

  const handleMouseLeave = () => {
    if (isActive) return;

    gsap.to(selector, {
      opacity: 0.4,
      duration: 0.4,
      ease: "expo.inOut",
    });
    gsap.to(lineSelector, {
      scaleX: 0,
      duration: 0.4,
      ease: "expo.inOut",
      onComplete: () => {
        gsap.set(lineSelector, { transformOrigin: "left" });
      },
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
      className="relative pb-px"
      style={{ opacity }}
    >
      {children}
      <div
        className="absolute bottom-0 left-0 w-full h-px bg-black"
        style={{ transform: `scaleX(${isActive ? 1 : 0})` }}
      />
    </Link>
  );
}
