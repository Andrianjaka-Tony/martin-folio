"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DelimitedText } from "@/components/shared/delimited-text";
import { useSidebar } from "@/providers/sidebar.provider";
import { useLoading } from "@/providers/loading.provider";
import { useVideoNav } from "@/providers/video-nav.provider";
import { VideoProject } from "@/types/project.type";
import { PROJECTS as P } from "@/data/projects.data";

const PROJECTS = P.filter((p) => p.type === "video") as VideoProject[];
const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

export function BottomNav() {
  const { open } = useSidebar();
  const { isLoading } = useLoading();
  const { video: navVideo } = useVideoNav();
  const loaderWasShown = useRef(isLoading);

  const [displayedVideo, setDisplayedVideo] = useState<VideoProject>(PROJECTS[0]);
  const firstElRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoading) return;
    const delay = loaderWasShown.current ? DELAY_AFTER_LOADER : DELAY_DEFAULT;
    gsap.fromTo(
      "#bottom-navbar",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.inOut", delay },
    );
  }, [isLoading]);

  useEffect(() => {
    if (navVideo.id === displayedVideo.id) return;

    gsap.killTweensOf(firstElRef.current);
    gsap.to(firstElRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: "power3.inOut",
      onComplete: () => {
        setDisplayedVideo(navVideo);
        gsap.to(firstElRef.current, {
          opacity: 1,
          duration: 0.3,
          ease: "power3.inOut",
        });
      },
    });
  }, [navVideo]);

  return (
    <nav
      id="bottom-navbar"
      style={{ opacity: 0 }}
      className="fixed z-10 bottom-2.5 right-4 w-fit h-20 flex gap-1 items-center text-xs tracking-tight uppercase"
    >
      <div
        id="video-indicator"
        ref={firstElRef}
        className="bg-white/10 p-2 h-full flex items-center backgrop-blured"
      >
        <img
          className="h-full w-fit object-cover aspect-[1.5]"
          src={displayedVideo.placeholder}
          alt={displayedVideo.title}
        />
        <div className="px-10">
          <DelimitedText>{displayedVideo.title}</DelimitedText>
        </div>
      </div>

      <div
        onClick={open}
        className="bg-white/10 px-4 h-full flex items-center backgrop-blured cursor-pointer!"
      >
        <DelimitedText>All projects</DelimitedText>
      </div>
      <div className="bg-white/10 px-4 h-full flex items-center backgrop-blured">
        <DelimitedText>Contact</DelimitedText>
      </div>
    </nav>
  );
}
