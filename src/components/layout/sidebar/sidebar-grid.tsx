"use client";

import { useRef } from "react";

import { SidebarCard } from "@/components/layout/sidebar/sidebar-card";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

import { VideoProject } from "@/types/project.type";

import { PROJECTS } from "@/data/projects.data";

type Props = {
  category: SidebarCategory;
};
export function SidebarGrid({ category }: Props) {
  const ref = useRef(null);

  let projects: VideoProject[] = PROJECTS.filter((project) => project.type === "video");
  if (category !== "all") {
    projects = projects.filter((project) => project.categories.includes(category));
  }

  return (
    <div ref={ref} id="sidebar-grid" className="mt-3 grid grid-cols-2 gap-3 text-white">
      {projects.map((video) => (
        <SidebarCard key={video.id} video={video as VideoProject} />
      ))}
    </div>
  );
}
