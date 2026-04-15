"use client";

import { PROJECTS as P } from "@/data/projects.data";
import { useScrollStop } from "@/hooks/use-scroll-stop";
import { VideoPlayer } from "@/modules/home/components/video-player";
import { VideoProject } from "@/types/project.type";
import { useLenis } from "lenis/react";
import { useScroll } from "motion/react";
import { useRef } from "react";

export function VideoList() {
  const PROJECTS = P.filter((project) => project.type === "video");

  const ref = useRef(null);
  const lenis = useLenis();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["0 0", "1 0"],
  });
  useScrollStop(() => {
    const currentProgress = scrollYProgress.get();
    const projectIndexToSnap = Math.round(currentProgress * PROJECTS.length);
    const project = PROJECTS[projectIndexToSnap];
    const factor = 1 / (PROJECTS.length * 2);

    if (project) {
      const distance = Math.abs(currentProgress - projectIndexToSnap / PROJECTS.length);
      lenis?.scrollTo(`#${project.id}`, {
        duration: Math.max((1.2 * distance) / factor, 0.6),
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    }
  });

  return (
    <main ref={ref} className="relative w-screen min-h-screen">
      {PROJECTS.map((project) => (
        <VideoPlayer key={project.id} video={project as VideoProject} />
      ))}
    </main>
  );
}
