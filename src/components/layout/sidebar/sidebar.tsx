"use client";

import { SidebarContact } from "@/components/layout/sidebar/sidebar-contact";
import { SidebarFooter } from "@/components/layout/sidebar/sidebar-footer";
import { SidebarGrid } from "@/components/layout/sidebar/sidebar-grid";
import { SidebarLinks } from "@/components/layout/sidebar/sidebar-links";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { SmoothZone } from "@/components/shared/smooth-zone";
import { useSidebar } from "@/providers/sidebar.provider";
import gsap from "gsap";
import { useRef, useState } from "react";

export type View = "projects" | "contact";
export function Sidebar() {
  const ref = useRef(null);

  const { isOpened, view, setView } = useSidebar();
  const [currentCategory, setCurrentCategory] = useState<SidebarCategory>("all");

  const resetCategory = () => setCurrentCategory("all");

  const changeCategory = (category: SidebarCategory) => {
    gsap.to("#sidebar-grid .project-card", {
      opacity: 0,
      duration: 0.3,
      stagger: { each: 0.05 },
      ease: "power3.inOut",
      onComplete: () => setCurrentCategory(category),
    });
  };

  return (
    <aside ref={ref}>
      <div
        id="all-projects-modal"
        className="bg-white text-black fixed z-20 top-0 right-0 h-screen w-xl max-md:w-screen"
        style={{ clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" }}
      >
        <SmoothZone
          id="sidebar-content"
          className="py-3 px-3 md:py-3.5 md:px-5 pb-30 md:pb-30 h-full w-full overflow-y-scroll"
        >
          {view === "projects" && (
            <>
              <SidebarLinks
                category={currentCategory}
                changeCategory={changeCategory}
                resetCategory={resetCategory}
              />
              <SidebarGrid category={currentCategory} />
            </>
          )}
          {view === "contact" && <SidebarContact resetCategory={resetCategory} />}
        </SmoothZone>
        <SidebarFooter view={view} setView={setView} />
      </div>
    </aside>
  );
}
