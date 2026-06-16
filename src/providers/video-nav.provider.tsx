"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { VideoProject } from "@/types/project.type";
import { useProjects } from "@/providers/loading.provider";

type VideoNavContextType = {
  video: VideoProject | null;
  direction: 1 | -1;
  navigate: (video: VideoProject, direction: 1 | -1) => void;
};

const VideoNavContext = createContext<VideoNavContextType>({
  video: null,
  direction: 1,
  navigate: () => {},
});

export function VideoNavProvider({ children }: { children: React.ReactNode }) {
  const projects = useProjects();
  const [video, setVideo] = useState<VideoProject | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  // Default to the first video once content has loaded.
  useEffect(() => {
    if (video) return;
    const first = projects.find((p): p is VideoProject => p.type === "video");
    if (first) setVideo(first);
  }, [projects, video]);

  const navigate = (v: VideoProject, d: 1 | -1) => {
    setVideo(v);
    setDirection(d);
  };

  return (
    <VideoNavContext.Provider value={{ video, direction, navigate }}>
      {children}
    </VideoNavContext.Provider>
  );
}

export const useVideoNav = () => useContext(VideoNavContext);
