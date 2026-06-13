"use client";

import { useMemo, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { SidebarCard } from "@/components/layout/sidebar/sidebar-card";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

import { VideoProject } from "@/types/project.type";

import { PROJECTS } from "@/data/projects.data";

// PROJECTS is static — compute the video subset once instead of on every render.
const VIDEO_PROJECTS = PROJECTS.filter((project) => project.type === "video") as VideoProject[];

type Props = {
  category: SidebarCategory;
};
export function SidebarGrid({ category }: Props) {
  const ref = useRef(null);

  const projects = useMemo(
    () =>
      category === "all"
        ? VIDEO_PROJECTS
        : VIDEO_PROJECTS.filter((project) => project.categories.includes(category)),
    [category],
  );

  const isFirstRender = useRef(true);

  useGSAP(
    () => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      gsap.to(".project-card", {
        opacity: 1,
        duration: 0.5,
        stagger: 0.08,
        ease: "power3.inOut",
      });
    },
    { scope: ref, dependencies: [category] },
  );

  return (
    <div
      ref={ref}
      id="sidebar-grid"
      className="mt-3 grid grid-cols-2 gap-2 md:gap-3 text-white text-xs uppercase tracking-tight leading-none"
    >
      {projects.map((video) => (
        <SidebarCard key={video.id} video={video} />
      ))}
    </div>
  );
}
