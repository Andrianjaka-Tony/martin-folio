"use client";

import { useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { SidebarCard, SidebarPhotoCard } from "@/components/layout/sidebar/sidebar-card";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

import { VideoProject } from "@/types/project.type";
import { usePhotoProjects, useProjects } from "@/providers/loading.provider";

type Props = {
  category: SidebarCategory;
};
export function SidebarGrid({ category }: Props) {
  const ref = useRef(null);
  const pathname = usePathname();
  const allProjects = useProjects();
  const allPhotoProjects = usePhotoProjects();

  // Contextual grid: photo projects on /photography, video projects elsewhere.
  const isPhotography = pathname === "/photography";

  const projects = useMemo(() => {
    if (isPhotography) return [];
    const videos = allProjects.filter((p): p is VideoProject => p.type === "video");
    return category === "all"
      ? videos
      : videos.filter((project) => project.categories.includes(category));
  }, [allProjects, category, isPhotography]);

  const photoProjects = useMemo(() => {
    if (!isPhotography) return [];
    return category === "all"
      ? allPhotoProjects
      : allPhotoProjects.filter((project) => project.categories.includes(category));
  }, [allPhotoProjects, category, isPhotography]);

  const prevCategory = useRef(category);

  useGSAP(
    () => {
      // Only animate on a real category change — never on mount. Comparing the
      // value (rather than a first-render flag) is StrictMode-safe: the dev
      // double-invoke on mount keeps prev === category, so the cards aren't
      // revealed while the sidebar is closed (which killed the open reveal).
      if (prevCategory.current === category) return;
      prevCategory.current = category;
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
      className="group/grid mt-3 grid grid-cols-2 gap-2 md:gap-3 text-white text-xs uppercase tracking-tight leading-none"
    >
      {projects.map((video) => (
        <SidebarCard key={video.id} video={video} />
      ))}
      {photoProjects.map((project) => (
        <SidebarPhotoCard key={project.id} project={project} />
      ))}
    </div>
  );
}
