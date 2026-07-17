"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { useSidebar } from "@/providers/sidebar.provider";

import { X } from "lucide-react";
import { SidebarLink } from "@/components/layout/sidebar/sidebar-link";

import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { VideoProject } from "@/types/project.type";

import { buildSidebarItems } from "@/components/layout/sidebar/sidebar.data";
import { useCategories, usePhotoProjects, useProjects } from "@/providers/loading.provider";

type SidebarItemsProps = {
  category: SidebarCategory;
  changeCategory: (category: SidebarCategory) => void;
  resetCategory: () => void;
};
export function SidebarLinks({
  category: currentCategory,
  changeCategory,
  resetCategory,
}: SidebarItemsProps) {
  const { close } = useSidebar();
  const pathname = usePathname();
  const allCategories = useCategories();
  const videoProjects = useProjects();
  const photoProjects = usePhotoProjects();

  // The grid is contextual (videos on /, photo projects on /photography), so
  // only offer the categories actually used by the type being shown —
  // in the global order defined by the CMS.
  const usedCategories = useMemo(() => {
    const used = new Set(
      pathname === "/photography"
        ? photoProjects.flatMap((p) => p.categories)
        : videoProjects
            .filter((p): p is VideoProject => p.type === "video")
            .flatMap((p) => p.categories),
    );
    return allCategories.filter((c) => used.has(c));
  }, [pathname, videoProjects, photoProjects, allCategories]);

  const items = buildSidebarItems(usedCategories);

  return (
    <div className="w-full flex items-center justify-between gap-3 text-xs uppercase tracking-tight leading-none">
      {/* Single line: overflowing categories scroll horizontally (scrollbar hidden). */}
      <div className="flex gap-6 max-md:gap-3 min-w-0 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <div key={item.category} className="nav-item shrink-0" style={{ opacity: 0 }}>
            <SidebarLink
              category={item.category}
              currentCategory={currentCategory}
              changeCategory={changeCategory}
            >
              {item.label}
            </SidebarLink>
          </div>
        ))}
      </div>
      <Link
        href="#"
        className="shrink-0"
        onClick={(e) => {
          e.preventDefault();
          close(resetCategory);
        }}
      >
        <X
          className="nav-item h-3.5 w-3.5 -translate-y-px cursor-pointer!"
          style={{ opacity: 0 }}
          strokeWidth={1}
        />
      </Link>
    </div>
  );
}
