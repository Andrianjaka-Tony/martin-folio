"use client";

import { VideoPlayer } from "@/modules/home/components/video-player";
import { VideoProject } from "@/types/project.type";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useFullScreen } from "@/providers/full-screen.provider";
import { useVideoNav } from "@/providers/video-nav.provider";
import { useProjects } from "@/providers/loading.provider";
import { isFormField } from "@/lib/dom";

gsap.registerPlugin(CustomEase);
CustomEase.create("vt", "M0,0 C0.48,0.02 0.16,1.01 1,1");

const duration = 1.1;

// ─── Direction : bas ─────────────────────────────────────────────────────────

function animateOutDown(el: HTMLElement, onComplete: () => void) {
  // ✏️ sortie — direction bas
  gsap.set(el, { scale: 1, rotate: 0, filter: "brightness(1) blur(0px)" });
  gsap.to(el, {
    scale: 0.5,
    rotate: 4,
    filter: "brightness(0.1) blur(50px)",
    duration,
    ease: "vt",
    onComplete,
  });
}

function animateInDown(el: HTMLElement) {
  // ✏️ entrée — direction bas
  gsap.set(el, {
    clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
    y: "20vh",
    filter: "blur(50px)",
  });
  gsap.to(el, {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    y: 0,
    filter: "blur(0px)",
    duration,
    ease: "vt",
  });
}

// ─── Direction : haut ────────────────────────────────────────────────────────

function animateOutUp(el: HTMLElement, onComplete: () => void) {
  // ✏️ sortie — direction haut
  gsap.set(el, { scale: 1, rotate: 0, filter: "brightness(1) blur(0px)" });
  gsap.to(el, {
    scale: 0.5,
    rotate: -4,
    filter: "brightness(0.1) blur(50px)",
    duration,
    ease: "vt",
    onComplete,
  });
}

function animateInUp(el: HTMLElement) {
  // ✏️ entrée — direction haut
  gsap.set(el, {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
    y: "-20vh",
    filter: "blur(50px)",
  });
  gsap.to(el, {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    y: 0,
    filter: "blur(0px)",
    duration,
    ease: "vt",
  });
}

// ─────────────────────────────────────────────────────────────────────────────

export function VideoList() {
  const allProjects = useProjects();
  const projects = useMemo(
    () => allProjects.filter((p): p is VideoProject => p.type === "video"),
    [allProjects],
  );
  const projectsRef = useRef(projects);
  projectsRef.current = projects;

  const [currentIndex, setCurrentIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const isAnimating = useRef(false);
  const videoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { isFullScreen } = useFullScreen();
  const isFullScreenRef = useRef(isFullScreen);
  const goRef = useRef<(dir: 1 | -1) => void>(() => {});
  const transitionToRef = useRef<(index: number) => void>(() => {});
  const { navigate } = useVideoNav();

  useEffect(() => {
    isFullScreenRef.current = isFullScreen;
  }, [isFullScreen]);

  // ↑/↓ change video like the wheel/swipe, Home/End jump to first/last.
  // Detached entirely while in fullscreen so it can't fight VideoController's
  // own arrow listeners (seek / volume).
  useEffect(() => {
    if (isFullScreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFormField(document.activeElement)) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        goRef.current(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goRef.current(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        transitionToRef.current(0);
      } else if (e.key === "End") {
        e.preventDefault();
        transitionToRef.current(projectsRef.current.length - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullScreen]);

  useEffect(() => {
    // Core wheel transition: slide from the current video to an arbitrary index
    // (adjacent for the wheel, any target for a sidebar click on "/").
    // forcedDir keeps the slide direction natural when the index wraps around
    // (last → first must still slide forward).
    const transitionTo = (next: number, forcedDir?: 1 | -1) => {
      if (isFullScreenRef.current) return;
      if (isAnimating.current) return;

      const projects = projectsRef.current;
      const current = currentIndexRef.current;

      if (next === current || next < 0 || next >= projects.length) return;
      const dir: 1 | -1 = forcedDir ?? (next > current ? 1 : -1);

      const currentEl = videoRefs.current[current];
      const nextEl = videoRefs.current[next];
      if (!currentEl || !nextEl) return;

      isAnimating.current = true;
      currentEl.style.zIndex = "0";
      nextEl.style.zIndex = "1";

      const onComplete = () => {
        gsap.set(currentEl, {
          clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          scale: 1,
          rotate: 0,
          filter: "brightness(1) blur(0px)",
          y: 0,
        });
        currentEl.style.zIndex = "0";
        nextEl.style.zIndex = "0";

        currentIndexRef.current = next;
        setCurrentIndex(next);
        setTimeout(() => {
          isAnimating.current = false;
        }, 200);
      };

      navigate(projects[next], dir);

      if (dir > 0) {
        animateOutDown(currentEl, onComplete);
        animateInDown(nextEl);
      } else {
        animateOutUp(currentEl, onComplete);
        animateInUp(nextEl);
      }
    };

    // Infinite loop: past the last project we wrap back to the first (and
    // conversely), always sliding in the gesture's direction.
    const go = (dir: 1 | -1) => {
      const len = projectsRef.current.length;
      if (!len) return;
      transitionTo((currentIndexRef.current + dir + len) % len, dir);
    };
    goRef.current = go;
    transitionToRef.current = transitionTo;

    // Set the target video instantly (no slide) — used when arriving from
    // another page, where the page transition already covers the change.
    const jumpTo = (id: string) => {
      const projects = projectsRef.current;
      const idx = projects.findIndex((p) => p.id === id);
      if (idx < 0 || idx === currentIndexRef.current) return;

      const dir: 1 | -1 = idx > currentIndexRef.current ? 1 : -1;
      videoRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.killTweensOf(el);
        gsap.set(el, {
          clipPath:
            i === idx
              ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
              : "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          scale: 1,
          rotate: 0,
          filter: "brightness(1) blur(0px)",
          y: 0,
          zIndex: 0,
        });
      });

      isAnimating.current = false;
      currentIndexRef.current = idx;
      setCurrentIndex(idx);
      navigate(projects[idx], dir);
    };

    // Same-page sidebar click ("/"): replicate the wheel slide to the target.
    const onGoto = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!id) return;
      const idx = projectsRef.current.findIndex((p) => p.id === id);
      if (idx >= 0) transitionTo(idx);
    };

    // Arriving from /photography via "/?v=<id>": jump then clean the URL.
    const params = new URLSearchParams(window.location.search);
    const target = params.get("v");
    if (target) {
      jumpTo(target);
      params.delete("v");
      const qs = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
    }

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 5) return;
      go(e.deltaY > 0 ? 1 : -1);
    };

    // Touch swipe (mobile): swipe up → next, swipe down → previous.
    const SWIPE_THRESHOLD = 40;
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const deltaY = startY - e.changedTouches[0].clientY;
      if (Math.abs(deltaY) < SWIPE_THRESHOLD) return;
      go(deltaY > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("goto-video", onGoto as EventListener);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("goto-video", onGoto as EventListener);
    };
  }, [navigate]);

  return (
    // touch-none: swipes only feed the JS navigation above — without it the
    // browser attempts a native pan and the page drifts/bounces vertically.
    <main
      id="video-list"
      className="relative w-screen h-dvh overflow-hidden touch-none overscroll-none"
    >
      {projects.map((project, i) => (
        <div
          key={project.id}
          ref={(el) => {
            videoRefs.current[i] = el;
          }}
          className="absolute inset-0 w-full h-full"
          style={{
            clipPath:
              i === 0
                ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
                : "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
          }}
        >
          <VideoPlayer video={project} isActive={currentIndex === i} />
        </div>
      ))}
    </main>
  );
}
