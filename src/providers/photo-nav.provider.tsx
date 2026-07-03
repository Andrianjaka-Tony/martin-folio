"use client";

import { createContext, useContext, useRef, useState, RefObject } from "react";

// Shares photo-project navigation between the /photography gallery (which owns
// the scroll) and the bottom-nav indicator: the gallery reports the centered
// project and registers a scroll-to function the indicator can call.
type PhotoNavContextType = {
  currentProjectId: string | null;
  setCurrentProjectId: (id: string | null) => void;
  scrollToRef: RefObject<(id: string) => void>;
};

const PhotoNavContext = createContext<PhotoNavContextType>({
  currentProjectId: null,
  setCurrentProjectId: () => {},
  scrollToRef: { current: () => {} },
});

export function PhotoNavProvider({ children }: { children: React.ReactNode }) {
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const scrollToRef = useRef<(id: string) => void>(() => {});

  return (
    <PhotoNavContext.Provider value={{ currentProjectId, setCurrentProjectId, scrollToRef }}>
      {children}
    </PhotoNavContext.Provider>
  );
}

export const usePhotoNav = () => useContext(PhotoNavContext);
