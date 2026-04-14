"use client";

import ReactLenis from "lenis/react";
import { VideoList } from "@/modules/home/components/video-list";
import { FullScreenProvider } from "@/providers/full-screen.provider";

export function HomePage() {
  return (
    <ReactLenis root options={{ duration: 1 }}>
      <FullScreenProvider>
        <VideoList />
      </FullScreenProvider>
    </ReactLenis>
  );
}
