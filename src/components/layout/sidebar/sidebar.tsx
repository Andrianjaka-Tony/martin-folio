"use client";

import { SidebarFooter } from "@/components/layout/sidebar/sidebar-footer";
import { SidebarGrid } from "@/components/layout/sidebar/sidebar-grid";
import { SidebarLinks } from "@/components/layout/sidebar/sidebar-links";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { SmoothZone } from "@/components/shared/smooth-zone";
import gsap from "gsap";
import { useRef, useState } from "react";

export function Sidebar() {
  const ref = useRef(null);
  const [currentCategory, setCurrentCategory] = useState<SidebarCategory>("all");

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
        className="bg-white text-black fixed z-20 top-0 right-0 h-screen w-xl text-xs uppercase tracking-tight leading-none"
        style={{ clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" }}
      >
        <SmoothZone className="py-2.5 px-4 pb-25 h-full w-full overflow-y-scroll">
          <SidebarLinks
            category={currentCategory}
            changeCategory={changeCategory}
            resetCategory={() => setCurrentCategory("all")}
          />
          <SidebarGrid category={currentCategory} />
        </SmoothZone>
        <SidebarFooter />
      </div>
    </aside>
  );
}
