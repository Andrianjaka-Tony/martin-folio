"use client";

import ReactLenis, { useLenis } from "lenis/react";

import { PROJECTS } from "@/data/projects.data";
import { PhotoProject } from "@/types/project.type";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

const PARALLAX_SCALE = 1.4;
const X_START = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 - PARALLAX_SCALE + 1);
const X_END = (100 / PARALLAX_SCALE) * (-PARALLAX_SCALE / 2 + PARALLAX_SCALE - 1);

export function PhotographyOptim() {
  const mainRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const projects = PROJECTS.filter((project) => project.type === "photo");

  useGSAP(
    () => {
      gsap.to(".image-project-card", {
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.1,
        stagger: 0.025,
        delay: 0.2,
        ease: "M0,0 C0.48,0.02 0.16,1.01 1,1",
      });
    },
    { scope: mainRef },
  );

  // Single scroll listener — read all rects first, then write all transforms (no layout thrashing)
  useLenis(() => {
    const viewportWidth = window.innerWidth;

    // Read phase — collect all positions before touching the DOM
    const progresses = cardRefs.current.map((card) => {
      if (!card) return null;
      const rect = card.getBoundingClientRect();

      // Skip cards fully outside viewport (+ 1 card buffer)
      if (rect.right < -rect.width || rect.left > viewportWidth + rect.width) return null;

      const progress = 1 - (rect.left + rect.width) / (viewportWidth + rect.width);
      return Math.max(0, Math.min(1, progress));
    });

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
            cardRef={(el) => {
              cardRefs.current[i] = el;
            }}
            imgRef={(el) => {
              imgRefs.current[i] = el;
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
}: {
  project: PhotoProject;
  cardRef: (el: HTMLDivElement | null) => void;
  imgRef: (el: HTMLImageElement | null) => void;
}) {
  return (
    <div
      ref={cardRef}
      className="image-project-card relative w-sm overflow-hidden translate-y-[100vh] opacity-0 blur-2xl"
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
          src={project.source}
          className="w-full h-full object-cover"
          style={{ scale: PARALLAX_SCALE, willChange: "transform" }}
        />
      </div>
    </div>
  );
}
