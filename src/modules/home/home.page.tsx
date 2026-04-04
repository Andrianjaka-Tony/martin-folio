import ReactLenis from "lenis/react";

import { VideoList } from "@/modules/home/components/video-list";
import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";

export function HomePage() {
  return (
    <ReactLenis root options={{ duration: 0.8 }}>
      <Navbar />
      <BottomNav />
      <VideoList />
    </ReactLenis>
  );
}
