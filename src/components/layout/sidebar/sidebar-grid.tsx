"use client";

import { useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { SidebarCard, SidebarPhotoCard } from "@/components/layout/sidebar/sidebar-card";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

import { VideoProject } from "@/types/project.type";
import { usePhotoProjects, useProjects } from "@/providers/loading.provider";
import { useSidebar } from "@/providers/sidebar.provider";

type Props = {
  category: SidebarCategory;
};
export function SidebarGrid({ category }: Props) {
  const ref = useRef(null);
  const pathname = usePathname();
  const allProjects = useProjects();
  const allPhotoProjects = usePhotoProjects();
  const { isOpened } = useSidebar();
  // Read the latest open state inside the tween without re-triggering it.
  const isOpenedRef = useRef(isOpened);
  isOpenedRef.current = isOpened;

  // Contextual grid: photo projects on /photography, video projects elsewhere.
  const isPhotography = pathname === "/photography";

  // "All" is curated from the backoffice: only projects flagged includeInAll
  // show there (missing field = included, so an older content.json is unchanged).
  // A specific category still lists every project carrying it.
  const projects = useMemo(() => {
    if (isPhotography) return [];
    const videos = allProjects.filter((p): p is VideoProject => p.type === "video");
    return category === "all"
      ? videos.filter((project) => project.includeInAll !== false)
      : videos.filter((project) => project.categories.includes(category));
  }, [allProjects, category, isPhotography]);

  const photoProjects = useMemo(() => {
    if (!isPhotography) return [];
    return category === "all"
      ? allPhotoProjects.filter((project) => project.includeInAll !== false)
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
      // A category change while CLOSED = the reset-to-"all" on close. Don't
      // reveal then — leave the new cards hidden so the open animation
      // (animateInSidebar) plays their fade-in on reopen. Reveal only when the
      // sidebar is actually open (an in-sidebar category switch).
      if (isOpenedRef.current) {
        gsap.to(".project-card", {
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.inOut",
        });
      } else {
        gsap.set(".project-card", { opacity: 0 });
      }
    },
    { scope: ref, dependencies: [category] },
  );

  return (
    <div
      ref={ref}
      id="sidebar-grid"
      className="group/grid grid grid-cols-2 gap-2 md:gap-3 text-white text-xs uppercase tracking-tight leading-none"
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
