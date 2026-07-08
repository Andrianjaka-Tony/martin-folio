"use client";

import ReactLenis, { useLenis } from "lenis/react";

import { Photo, PhotoProject } from "@/types/project.type";

import { useCallback, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { usePhotoProjects } from "@/providers/loading.provider";
import { usePhotoNav } from "@/providers/photo-nav.provider";
import { mediaUrl } from "@/lib/media";

gsap.registerPlugin(CustomEase);

const PARALLAX_SCALE = 1.4;
const X_START = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 - PARALLAX_SCALE + 1);
const X_END = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 + PARALLAX_SCALE - 1);

const ENTRANCE_EASE = "M0,0 C0.48,0.02 0.16,1.01 1,1";

// Maps a card's horizontal viewport position to its parallax progress [0,1].
function cardProgress(card: HTMLDivElement, viewportWidth: number): number | null {
  const rect = card.getBoundingClientRect();
  if (rect.right < -rect.width || rect.left > viewportWidth + rect.width) return null;
  const progress = 1 - (rect.left + rect.width) / (viewportWidth + rect.width);
  return Math.max(0, Math.min(1, progress));
}

// The active project = the last one whose first photo's center has reached (or
// passed to the left of) the viewport center. Projects are in scroll order.
function activeProjectId(
  projects: PhotoProject[],
  cardRefs: React.RefObject<Map<string, HTMLDivElement>>,
): string | null {
  const centerX = window.innerWidth / 2;
  let active: string | null = projects[0]?.id ?? null;
  for (const project of projects) {
    const first = project.photos[0];
    const card = first && cardRefs.current.get(first.id);
    if (!card) continue;
    const rect = card.getBoundingClientRect();
    if (rect.left + rect.width / 2 <= centerX + 1) active = project.id;
    else break;
  }
  return active;
}

// The 2.4s base duration feels right when crossing ~10 photos; scale it by the
// actual number of photos between the one at the viewport center and the
// target project's first photo, so short hops stay snappy and long jumps
// don't fly by.
// Vertical-swipe → horizontal-scroll boost on touch devices.
const SWIPE_Y_SENSITIVITY = 2;

const SCROLL_BASE_DURATION = 2.4;
const SCROLL_BASE_PHOTOS = 10;
const SCROLL_MIN_DURATION = 0.8;
const SCROLL_MAX_DURATION = 5;

function scrollDuration(
  projects: PhotoProject[],
  targetId: string,
  cardRefs: React.RefObject<Map<string, HTMLDivElement>>,
): number {
  const photos = projects.flatMap((p) => p.photos);
  const centerX = window.innerWidth / 2;

  let currentIndex = 0;
  let best = Infinity;
  photos.forEach((photo, i) => {
    const card = cardRefs.current.get(photo.id);
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - centerX);
    if (distance < best) {
      best = distance;
      currentIndex = i;
    }
  });

  const firstId = projects.find((p) => p.id === targetId)?.photos[0]?.id;
  const targetIndex = firstId ? photos.findIndex((p) => p.id === firstId) : currentIndex;
  const count = Math.abs(targetIndex - currentIndex);

  const duration = SCROLL_BASE_DURATION * (count / SCROLL_BASE_PHOTOS);
  return Math.min(SCROLL_MAX_DURATION, Math.max(SCROLL_MIN_DURATION, duration));
}

// Horizontal distance to scroll so a project's first photo lands at the center.
function firstPhotoDelta(
  project: PhotoProject | undefined,
  cardRefs: React.RefObject<Map<string, HTMLDivElement>>,
): number | null {
  const first = project?.photos[0];
  const card = first && cardRefs.current.get(first.id);
  if (!card) return null;
  const rect = card.getBoundingClientRect();
  return rect.left + rect.width / 2 - window.innerWidth / 2;
}

export function PhotographyOptim() {
  const isMobile = useIsMobile();
  // Tablets: wide enough for the desktop breakpoint but touch-driven — Lenis
  // (wheel-based) never fires there, leaving native scroll on the whole page
  // (x AND y, since 100vh overflows with the browser toolbar) and pushing the
  // bottom nav below the visible viewport. Route every touch-primary device
  // to the touch implementation; card sizing stays responsive via md:.
  const isTouch = useIsMobile("(pointer: coarse)");
  return isMobile || isTouch ? <PhotographyTouch /> : <PhotographyDesktop />;
}

// Shared parallax driver: keyed by photo id so the gallery structure (project
// intros interleaved with photos) doesn't matter — we just track every image.
function useParallax() {
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const imgRefs = useRef(new Map<string, HTMLImageElement>());

  const apply = (viewportWidth: number) => {
    for (const [id, card] of cardRefs.current) {
      const progress = cardProgress(card, viewportWidth);
      if (progress === null) continue;
      const img = imgRefs.current.get(id);
      if (img) gsap.set(img, { xPercent: X_START + (X_END - X_START) * progress });
    }
  };

  return { cardRefs, imgRefs, apply };
}

function PhotographyTouch() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const projects = usePhotoProjects();
  const { cardRefs, imgRefs, apply } = useParallax();
  const { setCurrentProjectId, scrollToRef } = usePhotoNav();
  const lastActive = useRef<string | null>(null);

  const updateActive = useCallback(() => {
    const active = activeProjectId(projects, cardRefs);
    if (active && active !== lastActive.current) {
      lastActive.current = active;
      setCurrentProjectId(active);
    }
  }, [projects, cardRefs, setCurrentProjectId]);

  useGSAP(
    () => {
      gsap.to(".image-project-card", {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.1,
        stagger: 0.04,
        delay: 0.2,
        ease: ENTRANCE_EASE,
      });
    },
    { scope: scrollRef },
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      apply(window.innerWidth);
      updateActive();
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  // Touch: a vertical swipe (scroll Y) also drives the horizontal gallery —
  // the vertical delta is mapped to scrollLeft. Horizontal swipes stay native.
  // The vertical mapping gets a boost: 1:1 feels sluggish because a thumb
  // travels less vertically than the horizontal distance it means to cover.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let lastX = 0;
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const dx = lastX - x;
      const dy = lastY - y;
      lastX = x;
      lastY = y;
      // Vertical-dominant → convert to horizontal scroll (and block page bounce).
      if (Math.abs(dy) > Math.abs(dx)) {
        el.scrollLeft += dy * SWIPE_Y_SENSITIVITY;
        e.preventDefault();
      }
    };
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  // Register scroll-to-project (called by the bottom-nav indicator) + init.
  useEffect(() => {
    scrollToRef.current = (id) => {
      const delta = firstPhotoDelta(
        projects.find((p) => p.id === id),
        cardRefs,
      );
      const el = scrollRef.current;
      if (delta === null || !el) return;
      el.scrollTo({ left: el.scrollLeft + delta, behavior: "smooth" });
    };
    if (projects[0]) {
      lastActive.current = projects[0].id;
      setCurrentProjectId(projects[0].id);
    }
    return () => {
      scrollToRef.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  return (
    // touch-pan-x: the browser only ever pans horizontally natively — kills the
    // small y drift/bounce during swipes; vertical gestures reach the JS handler.
    <div
      ref={scrollRef}
      className="h-dvh w-screen overflow-x-auto overflow-y-hidden touch-pan-x overscroll-none"
    >
      <main className="h-dvh w-max px-[20vw] pb-52 md:px-[calc(50vw-12rem)] md:pb-0 flex gap-4 items-center">
        {projects
          .flatMap((p) => p.photos)
          .map((photo) => (
            <ProjectImage
              key={photo.id}
              photo={photo}
              cardClassName="w-[60vw] md:w-sm max-h-full"
              cardRefs={cardRefs}
              imgRefs={imgRefs}
            />
          ))}
      </main>
    </div>
  );
}

function PhotographyDesktop() {
  const mainRef = useRef<HTMLElement>(null);
  const projects = usePhotoProjects();
  const { cardRefs, imgRefs, apply } = useParallax();
  const { setCurrentProjectId, scrollToRef } = usePhotoNav();
  const lenisRef = useRef<ReturnType<typeof useLenis>>(null);
  const lastActive = useRef<string | null>(null);

  const updateActive = useCallback(() => {
    const active = activeProjectId(projects, cardRefs);
    if (active && active !== lastActive.current) {
      lastActive.current = active;
      setCurrentProjectId(active);
    }
  }, [projects, cardRefs, setCurrentProjectId]);

  useGSAP(
    () => {
      gsap.to(".image-project-card", {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.1,
        stagger: 0.025,
        delay: 0.2,
        ease: ENTRANCE_EASE,
      });
    },
    { scope: mainRef },
  );

  const lenis = useLenis(() => {
    apply(window.innerWidth);
    updateActive();
  });
  lenisRef.current = lenis;

  // Register scroll-to-project (called by the bottom-nav indicator) + init.
  useEffect(() => {
    scrollToRef.current = (id) => {
      const delta = firstPhotoDelta(
        projects.find((p) => p.id === id),
        cardRefs,
      );
      const l = lenisRef.current;
      if (delta === null || !l) return;
      l.scrollTo(l.scroll + delta, { duration: scrollDuration(projects, id, cardRefs) });
    };
    if (projects[0]) {
      lastActive.current = projects[0].id;
      setCurrentProjectId(projects[0].id);
    }
    return () => {
      scrollToRef.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main ref={mainRef} className="h-screen w-max px-[calc(50vw-12rem)] flex gap-4 items-center">
        {projects
          .flatMap((p) => p.photos)
          .map((photo) => (
            <ProjectImage key={photo.id} photo={photo} cardRefs={cardRefs} imgRefs={imgRefs} />
          ))}
      </main>
    </ReactLenis>
  );
}

function ProjectImage({
  photo,
  cardRefs,
  imgRefs,
  cardClassName = "w-sm",
}: {
  photo: Photo;
  cardRefs: React.RefObject<Map<string, HTMLDivElement>>;
  imgRefs: React.RefObject<Map<string, HTMLImageElement>>;
  cardClassName?: string;
}) {
  return (
    <div
      ref={(el) => {
        if (el) cardRefs.current.set(photo.id, el);
        else cardRefs.current.delete(photo.id);
      }}
      className={`image-project-card relative ${cardClassName} overflow-hidden translate-y-[100vh] opacity-0 blur-2xl`}
      style={
        {
          aspectRatio: photo.aspectRatio,
          contain: "layout style",
        } as React.CSSProperties
      }
    >
      <div className="absolute inset-0 top-1/2 left-1/2 -translate-y-1/2 w-full h-full">
        <img
          ref={(el) => {
            if (el) imgRefs.current.set(photo.id, el);
            else imgRefs.current.delete(photo.id);
          }}
          src={mediaUrl(photo.source)}
          className="w-full h-full object-cover"
          style={{ scale: PARALLAX_SCALE, willChange: "transform" }}
        />
      </div>
    </div>
  );
}
