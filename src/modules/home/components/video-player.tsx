"use client";

import { useRef } from "react";
import { VideoProject } from "@/types/projec.type";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { FullScreenIcon } from "@/components/icons/full-screen.icon";

type Props = { video: VideoProject };
export function VideoPlayer({ video }: Props) {
  const containerRef = useRef(null);

  const { scrollYProgress: progress } = useScroll({
    target: containerRef,
    offset: ["0 1", "1 0"],
  });
  const y = useTransform(progress, [0, 1], [-30, 30]);
  const yTemplate = useMotionTemplate`${y}vh`;

  return (
    <div ref={containerRef} id={video.id} className="relative w-screen h-screen overflow-hidden">
      <motion.div className="relative w-screen h-screen" style={{ y: yTemplate }}>
        {/* <img
          src={video.placeholder}
          alt={video.title}
          className="absolute w-full h-full object-cover opacity-70"
        /> */}
        <video
          src={video.source}
          autoPlay
          muted
          loop
          className="absolute w-full h-full object-cover opacity-70"
        ></video>
      </motion.div>

      <div className="absolute bottom-3 left-4 tracking-tight uppercase text-xs">
        <FullScreenIcon className="h-6 w-6 cursor-pointer!" />
      </div>
    </div>
  );
}
