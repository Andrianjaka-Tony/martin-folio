"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, useInView, useMotionTemplate, useScroll, useTransform } from "motion/react";

import { FullScreenIcon } from "@/components/icons/full-screen.icon";

import { VideoProject } from "@/types/projec.type";
import { useFullScreen } from "@/providers/full-screen.provider";

type Props = { video: VideoProject };
export function VideoPlayer({ video }: Props) {
  const { isFullScreen, startFullScreen, stopFullScreen } = useFullScreen();

  const containerRef = useRef(null);
  const viewRef = useRef(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isInView = useInView(viewRef, { once: false });

  const { scrollYProgress: progress } = useScroll({
    target: containerRef,
    offset: ["0 1", "1 0"],
  });
  const y = useTransform(progress, [0, 1], [-30, 30]);
  const yTemplate = useMotionTemplate`${y}vh`;

  const enterFullScreen = () => {
    startFullScreen();
    gsap.to(videoRef.current, {
      opacity: 1,
      duration: 0.8,
      ease: "power3.inOut",
    });
  };

  const exitFullScreen = () => {
    gsap.to(videoRef.current, {
      opacity: 0.4,
      duration: 0.8,
      ease: "power3.inOut",
      onComplete: stopFullScreen,
    });
  };

  const toggleFullScreen = () => {
    if (isFullScreen) {
      exitFullScreen();
    } else {
      enterFullScreen();
    }
  };

  useEffect(() => {
    if (!videoRef.current) return;

    if (isInView) {
      videoRef.current?.play();
    } else {
      videoRef.current?.pause();
    }
  }, [isInView]);

  return (
    <div ref={containerRef} id={video.id} className="relative w-screen h-screen overflow-hidden">
      <motion.div className="relative w-screen h-screen" style={{ y: yTemplate }}>
        <video
          ref={videoRef}
          src={video.source}
          muted
          loop
          className="absolute w-full h-full object-cover opacity-40"
        ></video>
      </motion.div>

      <div ref={viewRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      <div className="absolute bottom-3 left-4 tracking-tight uppercase text-2xl">
        <FullScreenIcon onClick={toggleFullScreen} className="h-6 w-6 cursor-pointer!" />
      </div>
    </div>
  );
}
