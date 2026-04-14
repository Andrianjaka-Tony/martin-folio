"use client";

import { DelimitedText } from "@/components/shared/delimited-text";
import { useSidebar } from "@/providers/sidebar.provider";

export function BottomNav() {
  const { open } = useSidebar();

  return (
    <nav
      id="bottom-navbar"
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
