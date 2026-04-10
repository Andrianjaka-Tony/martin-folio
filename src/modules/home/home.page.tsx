"use client";

import ReactLenis from "lenis/react";
import { VideoList } from "@/modules/home/components/video-list";
import { Navbar } from "@/components/layout/navbar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Sidebar } from "@/components/layout/sidebar/sidebar";
import { SidebarProvider } from "@/providers/sidebar.provider";
import { FullScreenProvider } from "@/providers/full-screen.provider";

export function HomePage() {
  return (
    <SidebarProvider>
      <ReactLenis root options={{ duration: 1 }}>
        <FullScreenProvider>
          <VideoList />
        </FullScreenProvider>
      </ReactLenis>
      <Navbar />
      <BottomNav />
      <Sidebar />
    </SidebarProvider>
  );
}
