"use client";

import { SidebarContact } from "@/components/layout/sidebar/sidebar-contact";
import { SidebarFooter } from "@/components/layout/sidebar/sidebar-footer";
import { SidebarGrid } from "@/components/layout/sidebar/sidebar-grid";
import { SidebarLinks } from "@/components/layout/sidebar/sidebar-links";
import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { SmoothZone } from "@/components/shared/smooth-zone";
import { useSidebar } from "@/providers/sidebar.provider";
import { useIsMobile } from "@/hooks/use-is-mobile";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

export type View = "projects" | "contact";
export function Sidebar() {
  const ref = useRef(null);

  const { isOpened, view, setView, close, closeResetRef } = useSidebar();
  const [currentCategory, setCurrentCategory] = useState<SidebarCategory>("all");
  const isMobile = useIsMobile();
  const [topOffset, setTopOffset] = useState(0);
  const [scrollReset, setScrollReset] = useState(0);

  // Runs after every close animation (any trigger — X, Escape, overlay, or a
  // project click): back to "all" and scroll the grid to the top.
  closeResetRef.current = () => {
    setCurrentCategory("all");
    setScrollReset((n) => n + 1);
  };

  // Mobile: the modal starts right below the navbar (which stays visible
  // above it) + 16px. Measure #navbar itself, not the logo block inside it —
  // the nav's own py-3 padding must count too, or the modal sits ~24px too
  // high. offsetHeight (not rects) so the navbar's entrance transform can't
  // skew the measure. Height derives from 100dvh, so it self-adjusts to the
  // real viewport (Safari's toolbar, etc).
  useEffect(() => {
    if (!isMobile) {
      setTopOffset(0);
      return;
    }
    const measure = () => {
      const navbar = document.getElementById("navbar");
      setTopOffset(navbar ? navbar.offsetHeight + 16 : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isMobile]);

  // Category reset for the explicit-close paths' onComplete. The scroll reset
  // (and this same category reset) also runs via closeResetRef on every close,
  // so programmatic closes (project click) are covered too.
  const resetCategory = () => setCurrentCategory("all");

  // Close on Escape while open.
  useEffect(() => {
    if (!isOpened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(resetCategory);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpened]);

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
      {/* Transparent overlay: click outside the modal to close (sits below it). */}
      {isOpened && (
        <div
          onClick={() => close(resetCategory)}
          className="fixed inset-0 z-15 bg-transparent"
          aria-hidden
        />
      )}
      <div
        id="all-projects-modal"
        className="bg-white text-black fixed z-20 top-0 right-0 h-screen w-xl max-md:w-screen"
        style={{
          clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
          ...(isMobile && topOffset
            ? { top: topOffset, height: `calc(100dvh - ${topOffset}px)` }
            : {}),
        }}
      >
        <div id="sidebar-content" className="h-full w-full">
          {view === "projects" && (
            // Category links stay fixed at the top; only the grid scrolls, so
            // the filters remain reachable however far the grid is scrolled.
            <div className="flex flex-col h-full">
              <div className="shrink-0 px-3 pt-3 pb-2 md:px-5 md:pt-3.5 md:pb-2.5">
                <SidebarLinks
                  category={currentCategory}
                  changeCategory={changeCategory}
                  resetCategory={resetCategory}
                />
              </div>
              <SmoothZone
                className="flex-1 min-h-0 w-full overflow-y-scroll"
                contentClassName="px-3 pb-30 md:px-5"
                resetSignal={scrollReset}
              >
                <SidebarGrid category={currentCategory} />
              </SmoothZone>
            </div>
          )}
          {view === "contact" && (
            <SmoothZone
              className="h-full w-full overflow-y-scroll"
              contentClassName="py-3 px-3 md:py-3.5 md:px-5 pb-30"
            >
              <SidebarContact resetCategory={resetCategory} />
            </SmoothZone>
          )}
        </div>
        <SidebarFooter view={view} setView={setView} />
      </div>
    </aside>
  );
}
