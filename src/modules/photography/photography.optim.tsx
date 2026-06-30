"use client";

import ReactLenis, { useLenis } from "lenis/react";

import { Photo, PhotoProject } from "@/types/project.type";

import { Fragment, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { usePhotoProjects } from "@/providers/loading.provider";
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

export function PhotographyOptim() {
  const isMobile = useIsMobile();
  return isMobile ? <PhotographyMobile /> : <PhotographyDesktop />;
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

function PhotographyMobile() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const projects = usePhotoProjects();
  const { cardRefs, imgRefs, apply } = useParallax();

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
    const onScroll = () => apply(window.innerWidth);
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects]);

  return (
    <div ref={scrollRef} className="h-dvh w-screen overflow-x-auto overflow-y-hidden">
      <main className="h-dvh w-max px-[20vw] pb-52 flex gap-4 items-center">
        {projects.map((project) => (
          <Fragment key={project.id}>
            <ProjectIntro project={project} className="w-[55vw]" />
            {project.photos.map((photo) => (
              <ProjectImage
                key={photo.id}
                photo={photo}
                cardClassName="w-[60vw] max-h-full"
                cardRefs={cardRefs}
                imgRefs={imgRefs}
              />
            ))}
          </Fragment>
        ))}
      </main>
    </div>
  );
}

function PhotographyDesktop() {
  const mainRef = useRef<HTMLElement>(null);
  const projects = usePhotoProjects();
  const { cardRefs, imgRefs, apply } = useParallax();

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

  useLenis(() => apply(window.innerWidth));

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main ref={mainRef} className="h-screen w-max px-[calc(50vw-12rem)] flex gap-4 items-center">
        {projects.map((project) => (
          <Fragment key={project.id}>
            <ProjectIntro project={project} className="w-72" />
            {project.photos.map((photo) => (
              <ProjectImage key={photo.id} photo={photo} cardRefs={cardRefs} imgRefs={imgRefs} />
            ))}
          </Fragment>
        ))}
      </main>
    </ReactLenis>
  );
}

// Project header: name + description, shown before the project's photos.
function ProjectIntro({ project, className = "" }: { project: PhotoProject; className?: string }) {
  return (
    <div className={`image-project-card shrink-0 translate-y-[100vh] opacity-0 blur-2xl ${className}`}>
      <h2 className="text-2xl font-medium uppercase tracking-tight leading-none">{project.name}</h2>
      {project.description && (
        <p className="mt-3 max-w-xs text-sm leading-snug text-white/60">{project.description}</p>
      )}
    </div>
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
