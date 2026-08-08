"use client";

import ReactLenis, { useLenis } from "lenis/react";

import { Photo, PhotoProject } from "@/types/project.type";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { usePhotoProjects } from "@/providers/loading.provider";
import { usePhotoNav } from "@/providers/photo-nav.provider";
import { mediaUrl } from "@/lib/media";
import { PhotoLightbox } from "@/modules/photography/photo-lightbox";

gsap.registerPlugin(CustomEase);

const PARALLAX_SCALE = 1.4;
const X_START = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 - PARALLAX_SCALE + 1);
const X_END = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 + PARALLAX_SCALE - 1);

const ENTRANCE_EASE = "M0,0 C0.48,0.02 0.16,1.01 1,1";

// Vertical-swipe → horizontal-scroll boost on touch devices.
const SWIPE_Y_SENSITIVITY = 2.5;
// Damped touch scroll: gestures move a target, a rAF loop damps the real
// scrollLeft toward it; on release the last velocity is thrown into the
// target so both axes share the same Lenis-like inertia. The damping is
// time-based exactly like Lenis (1 - exp(-lerp * 60 * dt)) so the feel is
// framerate-independent; 0.1 is Lenis's default lerp.
const TOUCH_LERP = 0.1;
const TOUCH_THROW = 14;

// Maps a card's horizontal viewport position to its parallax progress [0,1].
function cardProgress(card: HTMLDivElement, viewportWidth: number): number | null {
  const rect = card.getBoundingClientRect();
  if (rect.right < -rect.width || rect.left > viewportWidth + rect.width) return null;
  const progress = 1 - (rect.left + rect.width) / (viewportWidth + rect.width);
  return Math.max(0, Math.min(1, progress));
}

// Reads and consumes the ?p=<projectId> deep link set by the sidebar's photo
// cards (mirrors the home's ?v=<id> handling).
function consumeProjectParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  const target = params.get("p");
  if (!target) return null;
  params.delete("p");
  const qs = params.toString();
  window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
  return target;
}

export function PhotographyOptim() {
  const isMobile = useIsMobile();
  // Tablets: wide enough for the desktop breakpoint but touch-driven — Lenis
  // (wheel-based) never fires there. Route every touch-primary device to the
  // touch implementation; card sizing stays responsive via md:.
  const isTouch = useIsMobile("(pointer: coarse)");
  return isMobile || isTouch ? <PhotographyTouch /> : <PhotographyDesktop />;
}

// Shared parallax driver, keyed by photo id.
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

// One project at a time: the gallery shows only the current project's photos;
// the bottom-nav indicator (and sidebar cards) switch projects with an
// out → swap → entrance transition. Owns the current id + the deep link init.
// `stagger` must match the variant's entrance stagger: the exit is the exact
// mirror (same timing/ease, y inverted upward).
function useCurrentProject(
  containerRef: React.RefObject<HTMLElement | null>,
  stagger: number,
  onSwap: () => void,
) {
  const projects = usePhotoProjects();
  const { setCurrentProjectId, scrollToRef } = usePhotoNav();
  const [currentId, setCurrentId] = useState<string | null>(null);
  const currentIdRef = useRef<string | null>(null);
  currentIdRef.current = currentId;
  const switching = useRef(false);

  // Init: deep link (?p=) or first project.
  useEffect(() => {
    if (currentIdRef.current || !projects.length) return;
    const target = consumeProjectParam();
    const id = target && projects.some((p) => p.id === target) ? target : projects[0].id;
    setCurrentId(id);
    setCurrentProjectId(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  // Register the switcher (indicator picker + same-page sidebar cards).
  useEffect(() => {
    scrollToRef.current = (id: string) => {
      if (id === currentIdRef.current || switching.current) return;
      if (!projects.some((p) => p.id === id)) return;
      switching.current = true;
      setCurrentProjectId(id); // the indicator animates in parallel

      // Exit and entrance play SIMULTANEOUSLY: a single list can't animate
      // both projects, so the visible cards are cloned into a fixed overlay
      // that plays the exit (mirror of the entrance, y inverted) while the
      // real list swaps instantly and the new photos rise from the bottom.
      const cards = Array.from(
        containerRef.current?.querySelectorAll<HTMLElement>(".image-project-card") ?? [],
      );
      const overlay = document.createElement("div");
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden";
      const clones: HTMLElement[] = [];
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.right < 0 || rect.left > window.innerWidth) continue; // offscreen
        const clone = card.cloneNode(true) as HTMLElement;
        clone.style.position = "fixed";
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        clone.style.margin = "0";
        overlay.appendChild(clone);
        clones.push(clone);
      }
      document.body.appendChild(overlay);

      onSwap(); // reset the scroll position before the new photos mount
      setCurrentId(id);
      switching.current = false;

      gsap.to(clones, {
        y: "-100vh",
        opacity: 0,
        filter: "blur(40px)",
        duration: 1.1,
        stagger,
        ease: "power3.inOut",
        onComplete: () => overlay.remove(),
      });
    };
    return () => {
      scrollToRef.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  const current = projects.find((p) => p.id === currentId) ?? null;
  return { current, currentId };
}

function PhotographyTouch() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { cardRefs, imgRefs, apply } = useParallax();
  const [lightbox, setLightbox] = useState<number | null>(null);
  // True once a touch moved past the tap threshold — so a swipe doesn't also
  // open the lightbox on release.
  const movedRef = useRef(false);

  // Damped scroll driver shared by gestures: everything moves `target`, the
  // rAF loop lerps the real scrollLeft toward it.
  const targetRef = useRef(0);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  const startLoop = useCallback(() => {
    const el = scrollRef.current;
    if (!el || runningRef.current) return;
    runningRef.current = true;
    let lastTime = performance.now();
    const step = (time: number) => {
      // Clamp dt so a background-tab pause doesn't teleport the scroll.
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      const max = el.scrollWidth - el.clientWidth;
      targetRef.current = Math.max(0, Math.min(targetRef.current, max));
      const diff = targetRef.current - el.scrollLeft;
      if (Math.abs(diff) < 0.5) {
        el.scrollLeft = targetRef.current;
        runningRef.current = false;
        return;
      }
      el.scrollLeft += diff * (1 - Math.exp(-TOUCH_LERP * 60 * dt));
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const { current, currentId } = useCurrentProject(scrollRef, 0.04, () => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = 0;
    targetRef.current = 0;
  });

  // Entrance: replayed for every project swap (cards remount via key).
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
    { scope: scrollRef, dependencies: [currentId] },
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => apply(window.innerWidth);
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  // Touch: both axes drive the horizontal gallery — the dominant delta of each
  // move feeds the damped target (vertical boosted). On release the last
  // velocity is thrown so the gallery keeps gliding. Native panning is fully
  // disabled (touch-action: none on the div).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    targetRef.current = el.scrollLeft;
    let lastX = 0;
    let lastY = 0;
    let startX = 0;
    let startY = 0;
    let velocity = 0;
    const onTouchStart = (e: TouchEvent) => {
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
      startX = lastX;
      startY = lastY;
      movedRef.current = false;
      velocity = 0;
      targetRef.current = el.scrollLeft; // grab: kills any pending glide
    };
    const onTouchMove = (e: TouchEvent) => {
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const dx = lastX - x;
      const dy = lastY - y;
      lastX = x;
      lastY = y;
      // Past ~8px of travel it's a scroll, not a tap — block the lightbox open.
      if (Math.abs(x - startX) > 8 || Math.abs(y - startY) > 8) movedRef.current = true;
      const delta = Math.abs(dy) > Math.abs(dx) ? dy * SWIPE_Y_SENSITIVITY : dx;
      velocity = velocity * 0.3 + delta * 0.7;
      targetRef.current += delta;
      startLoop();
      e.preventDefault();
    };
    const onTouchEnd = () => {
      targetRef.current += velocity * TOUCH_THROW;
      startLoop();
    };
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, [startLoop]);

  return (
    // touch-none: the browser never pans natively — every gesture goes through
    // the damped driver above, so x and y share the same inertia and there is
    // no y drift/bounce during swipes.
    <div
      ref={scrollRef}
      className="h-dvh w-screen overflow-x-auto overflow-y-hidden touch-none overscroll-none"
    >
      <main
        key={currentId ?? "empty"}
        className="h-dvh w-max min-w-screen px-[20vw] pb-52 md:px-[calc(50vw-12rem)] md:pb-0 flex gap-4 items-center"
      >
        {(current?.photos ?? []).map((photo, i) => (
          <ProjectImage
            key={photo.id}
            photo={photo}
            cardClassName="w-[60vw] md:w-sm max-h-full"
            cardRefs={cardRefs}
            imgRefs={imgRefs}
            onOpen={() => {
              if (!movedRef.current) setLightbox(i);
            }}
          />
        ))}
      </main>
      {current && lightbox !== null && (
        <PhotoLightbox
          photos={current.photos}
          startIndex={lightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}

function PhotographyDesktop() {
  const mainRef = useRef<HTMLElement>(null);
  const { cardRefs, imgRefs, apply } = useParallax();
  const lenisRef = useRef<ReturnType<typeof useLenis>>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const { current, currentId } = useCurrentProject(mainRef, 0.025, () => {
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  });

  // The root Lenis caches its dimensions: after a project swap the content
  // width changes, and a stale limit leaves the scroll stuck at the end of
  // the previous (longer) project. Re-measure once the new photos are in.
  useEffect(() => {
    lenisRef.current?.resize();
  }, [currentId]);

  // Entrance: replayed for every project swap (cards remount via key).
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
    { scope: mainRef, dependencies: [currentId] },
  );

  const lenis = useLenis(() => {
    apply(window.innerWidth);
  });
  lenisRef.current = lenis;

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main
        key={currentId ?? "empty"}
        ref={mainRef}
        className="h-screen w-max min-w-screen px-[calc(50vw-12rem)] flex gap-4 items-center"
      >
        {(current?.photos ?? []).map((photo, i) => (
          <ProjectImage
            key={photo.id}
            photo={photo}
            cardRefs={cardRefs}
            imgRefs={imgRefs}
            onOpen={() => setLightbox(i)}
          />
        ))}
      </main>
      {current && lightbox !== null && (
        <PhotoLightbox
          photos={current.photos}
          startIndex={lightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </ReactLenis>
  );
}

function ProjectImage({
  photo,
  cardRefs,
  imgRefs,
  cardClassName = "w-sm",
  onOpen,
}: {
  photo: Photo;
  cardRefs: React.RefObject<Map<string, HTMLDivElement>>;
  imgRefs: React.RefObject<Map<string, HTMLImageElement>>;
  cardClassName?: string;
  onOpen?: () => void;
}) {
  return (
    <div
      ref={(el) => {
        if (el) cardRefs.current.set(photo.id, el);
        else cardRefs.current.delete(photo.id);
      }}
      onClick={onOpen}
      className={`image-project-card relative cursor-pointer! ${cardClassName} overflow-hidden translate-y-[100vh] opacity-0 blur-2xl`}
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
