"use client";

import ReactLenis from "lenis/react";

import { PROJECTS } from "@/data/projects.data";
import { PhotoProject } from "@/types/project.type";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

export function PhotographyPage() {
  const ref = useRef(null);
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
    { scope: ref },
  );

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main ref={ref} className="h-screen w-max px-[calc(50vw-12rem)] flex gap-4 items-center">
        {projects.map((project) => (
          <ProjectImage key={project.id} project={project} />
        ))}
      </main>
    </ReactLenis>
  );
}

function ProjectImage({ project }: { project: PhotoProject }) {
  const scale = 1.8;
  const ref = useRef(null);

  const xStart = (100 / scale) * (-scale / 2 - scale + 1);
  const xEnd = (100 / scale) * (-scale / 2 + scale - 1);

  const { scrollXProgress } = useScroll({ target: ref, axis: "x", offset: ["0 1", "1 0"] });
  const xTransform = useTransform(scrollXProgress, [0, 1], [`${xStart}%`, `${xEnd}%`]);

  return (
    <div
      ref={ref}
      className="image-project-card relative w-sm object-cover overflow-hidden translate-y-[100vh] opacity-0 blur-2xl"
      style={{ aspectRatio: project.aspectRatio }}
    >
      <div className="w-full h-full absolute top-1/2 left-1/2 -translate-y-1/2">
        <motion.img
          src={project.source}
          className="w-full h-full object-cover"
          style={{ scale, x: xTransform }}
        />
      </div>
    </div>
  );
}
