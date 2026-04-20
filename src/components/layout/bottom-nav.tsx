"use client";

import { DelimitedText } from "@/components/shared/delimited-text";
import { useSidebar } from "@/providers/sidebar.provider";
import { useLoading } from "@/providers/loading.provider";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

export function BottomNav() {
  const { open } = useSidebar();
  const { isLoading } = useLoading();
  const loaderWasShown = useRef(isLoading);

  useEffect(() => {
    if (isLoading) return;
    const delay = loaderWasShown.current ? DELAY_AFTER_LOADER : DELAY_DEFAULT;
    gsap.fromTo(
      "#bottom-navbar",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.inOut", delay },
    );
  }, [isLoading]);

  return (
    <nav
      id="bottom-navbar"
      style={{ opacity: 0 }}
      className="fixed z-10 bottom-3 right-4 w-fit h-20 flex gap-1 items-center text-xs tracking-tight uppercase"
    >
      <div className="bg-white/10 p-2 h-full flex items-center backgrop-blured">
        <img
          className="h-full w-fit object-cover aspect-[1.5]"
          src="/images/video-placeholder/placeholder-3.png"
        />
        <div className="px-10">
          <DelimitedText>Jeep X Loury Lag</DelimitedText>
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
