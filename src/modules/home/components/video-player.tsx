"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";

import { FullScreenIcon } from "@/components/icons/full-screen.icon";

import { VideoProject } from "@/types/project.type";
import { useFullScreen } from "@/providers/full-screen.provider";
import { getAsset } from "@/lib/preload-assets";

type Props = { video: VideoProject; isActive: boolean };
export function VideoPlayer({ video, isActive }: Props) {
  const { isFullScreen, startFullScreen, stopFullScreen } = useFullScreen();

  const containerRef = useRef(null);
  const videoSlotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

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
    const slot = videoSlotRef.current;
    if (!slot) return;

    const cached = getAsset(video.source) as HTMLVideoElement | null;
    const el = cached ?? document.createElement("video");

    if (!cached) {
      el.src = video.source;
      el.preload = "auto";
    }
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.className = "absolute w-full h-full object-cover opacity-40";

    slot.appendChild(el);
    videoRef.current = el;

    return () => {
      el.pause();
      if (el.parentNode === slot) slot.removeChild(el);
      videoRef.current = null;
    };
  }, [video.source]);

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
        <div ref={videoSlotRef} className="absolute inset-0 w-full h-full" />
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
