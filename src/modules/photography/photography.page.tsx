"use client";

import ReactLenis from "lenis/react";

import { PROJECTS } from "@/data/projects.data";
import { PhotoProject } from "@/types/project.type";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export function PhotographyPage() {
  const projects = PROJECTS.filter((project) => project.type === "photo");

  return (
    <ReactLenis root options={{ duration: 2, orientation: "horizontal" }}>
      <main className="h-screen w-max px-[calc(50vw-12rem)] flex gap-4 items-center">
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
      className="relative w-sm object-cover overflow-hidden"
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
