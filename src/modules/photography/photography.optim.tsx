"use client";

import ReactLenis, { useLenis } from "lenis/react";

import { PhotoProject } from "@/types/project.type";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { useProjects } from "@/providers/loading.provider";
import { mediaUrl } from "@/lib/media";

gsap.registerPlugin(CustomEase);

const PARALLAX_SCALE = 1.4;
const X_START = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 - PARALLAX_SCALE + 1);
const X_END = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 + PARALLAX_SCALE - 1);

const ENTRANCE_EASE = "M0,0 C0.48,0.02 0.16,1.01 1,1";

// Maps a card's horizontal viewport position to its parallax progress [0,1].
function cardProgress(card: HTMLDivElement, viewportWidth: number): number | null {
  const rect = card.getBoundingClientRect();
  // Skip cards fully outside viewport (+ 1 card buffer)
  if (rect.right < -rect.width || rect.left > viewportWidth + rect.width) return null;
  const progress = 1 - (rect.left + rect.width) / (viewportWidth + rect.width);
  return Math.max(0, Math.min(1, progress));
}

export function PhotographyOptim() {
  const isMobile = useIsMobile();
  return isMobile ? <PhotographyMobile /> : <PhotographyDesktop />;
}

// Same horizontal gallery + parallax as desktop, but scrolling happens on an
// inner container instead of the window. On mobile browsers `position: fixed`
// drifts/disappears during native horizontal *window* scroll (the navbar logo
// vanished); keeping the window still fixes that and the sideways overflow.
function PhotographyMobile() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const projects = useProjects().filter((p): p is PhotoProject => p.type === "photo");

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
      const viewportWidth = window.innerWidth;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const progress = cardProgress(card, viewportWidth);
        if (progress === null) return;
        const img = imgRefs.current[i];
        if (img) gsap.set(img, { xPercent: X_START + (X_END - X_START) * progress });
      });
    };

    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={scrollRef} className="h-dvh w-screen overflow-x-auto overflow-y-hidden">
      {/* pb reserves the bottom-nav's height: items-center then centres the photos
          in the area above it instead of behind it. */}
      <main className="h-dvh w-max px-[20vw] pb-52 flex gap-4 items-center">
        {projects.map((project, i) => (
          <ProjectImage
            key={project.id}
            project={project}
            cardClassName="w-[60vw] max-h-full"
            cardRef={(card) => {
              cardRefs.current[i] = card;
            }}
            imgRef={(img) => {
              imgRefs.current[i] = img;
            }}
          />
        ))}
      </main>
    </div>
  );
}

function PhotographyDesktop() {
  const mainRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const projects = useProjects().filter((p): p is PhotoProject => p.type === "photo");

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

  // Single scroll listener — read all rects first, then write all transforms (no layout thrashing)
  useLenis(() => {
    const viewportWidth = window.innerWidth;

    // Read phase — collect all positions before touching the DOM
    const progresses = cardRefs.current.map((card) =>
      card ? cardProgress(card, viewportWidth) : null,
    );

    // Write phase — apply all transforms after reads are done
    progresses.forEach((progress, i) => {
      if (progress === null) return;
      const img = imgRefs.current[i];
      if (!img) return;
      gsap.set(img, { xPercent: X_START + (X_END - X_START) * progress });
    });
  });

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main ref={mainRef} className="h-screen w-max px-[calc(50vw-12rem)] flex gap-4 items-center">
        {projects.map((project, i) => (
          <ProjectImage
            key={project.id}
            project={project}
            cardRef={(card) => {
              cardRefs.current[i] = card;
            }}
            imgRef={(img) => {
              imgRefs.current[i] = img;
            }}
          />
        ))}
      </main>
    </ReactLenis>
  );
}

function ProjectImage({
  project,
  cardRef,
  imgRef,
  cardClassName = "w-sm",
}: {
  project: PhotoProject;
  cardRef: (el: HTMLDivElement | null) => void;
  imgRef: (el: HTMLImageElement | null) => void;
  cardClassName?: string;
}) {
  return (
    <div
      ref={cardRef}
      className={`image-project-card relative ${cardClassName} overflow-hidden translate-y-[100vh] opacity-0 blur-2xl`}
      style={
        {
          aspectRatio: project.aspectRatio,
          contain: "layout style",
        } as React.CSSProperties
      }
    >
      <div className="absolute inset-0 top-1/2 left-1/2 -translate-y-1/2 w-full h-full">
        <img
          ref={imgRef}
          src={mediaUrl(project.source)}
          className="w-full h-full object-cover"
          style={{ scale: PARALLAX_SCALE, willChange: "transform" }}
        />
      </div>
    </div>
  );
}
