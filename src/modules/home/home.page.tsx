"use client";

import { useEffect } from "react";
import ReactLenis from "lenis/react";
import { VideoList } from "@/modules/home/components/video-list";
import { ScrollHint } from "@/modules/home/components/scroll-hint";
import { FullScreenProvider } from "@/providers/full-screen.provider";

export function HomePage() {
  // Lock page scroll on mobile while on "/" (the video list is fullscreen and
  // handles swipes itself; any residual body scroll shifts the layout).
  useEffect(() => {
    document.documentElement.classList.add("max-md:overflow-y-hidden");
    document.body.classList.add("max-md:overflow-y-hidden");
    return () => {
      document.documentElement.classList.remove("max-md:overflow-y-hidden");
      document.body.classList.remove("max-md:overflow-y-hidden");
    };
  }, []);

  return (
    <ReactLenis root options={{ duration: 1 }}>
      <FullScreenProvider>
        <VideoList />
        <ScrollHint />
      </FullScreenProvider>
    </ReactLenis>
  );
}
