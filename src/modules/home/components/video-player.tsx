"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";

import { FullScreenIcon } from "@/components/icons/full-screen.icon";

import { VideoProject } from "@/types/project.type";
import { useFullScreen } from "@/providers/full-screen.provider";

type Props = { video: VideoProject; isActive: boolean };
export function VideoPlayer({ video, isActive }: Props) {
  const { isFullScreen, startFullScreen, stopFullScreen } = useFullScreen();

  const containerRef = useRef(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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
      duration: 0.6,
      ease: "power3.inOut",
    });
    gsap.to(`#${video.id}-fs-icon` || null, {
      opacity: 0,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.set(`#${video.id}-fs-icon` || null, { display: "none" });
      },
    });
  };

  const exitFullScreen = () => {
    stopFullScreen();
    gsap.to(videoRef.current, {
      opacity: 0.4,
      duration: 0.6,
      ease: "power3.inOut",
    });
    gsap.set(`#${video.id}-fs-icon` || null, {
      display: "block",
      onComplete: () => {
        gsap.to(`#${video.id}-fs-icon` || null, {
          opacity: 1,
          duration: 0.6,
          ease: "power3.inOut",
        });
      },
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

    if (isActive) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      id={video.id}
      className="bg-black relative w-screen h-screen overflow-hidden"
    >
      <motion.div className="relative w-screen h-screen" style={{ y: yTemplate }}>
        <video
          ref={videoRef}
          src={video.source}
          muted
          loop
          className="absolute w-full h-full object-cover opacity-80"
        ></video>
      </motion.div>

      <div
        id={`${video.id}-fs-icon`}
        className="absolute bottom-3 left-4 tracking-tight uppercase text-2xl"
      >
        <FullScreenIcon onClick={toggleFullScreen} className="h-6 w-6 cursor-pointer!" />
      </div>
    </div>
  );
}
