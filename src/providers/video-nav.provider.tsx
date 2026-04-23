"use client";

import { createContext, useContext, useState } from "react";
import { PROJECTS as P } from "@/data/projects.data";
import { VideoProject } from "@/types/project.type";

const PROJECTS = P.filter((p) => p.type === "video") as VideoProject[];

type VideoNavContextType = {
  video: VideoProject;
  direction: 1 | -1;
  navigate: (video: VideoProject, direction: 1 | -1) => void;
};

const VideoNavContext = createContext<VideoNavContextType>({
  video: PROJECTS[0],
  direction: 1,
  navigate: () => {},
});

export function VideoNavProvider({ children }: { children: React.ReactNode }) {
  const [video, setVideo] = useState<VideoProject>(PROJECTS[0]);
  const [direction, setDirection] = useState<1 | -1>(1);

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
