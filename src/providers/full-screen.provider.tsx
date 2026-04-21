"use client";

import gsap from "gsap";
import { useLenis } from "lenis/react";
import { createContext, useContext, useState } from "react";

type FullScreenContextType = {
  isFullScreen: boolean;
  stopFullScreen: () => void;
  startFullScreen: () => void;
};

export const FullScreenContext = createContext<FullScreenContextType>({
  isFullScreen: false,
  stopFullScreen: () => {},
  startFullScreen: () => {},
});

export function FullScreenProvider({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  const startFullScreen = () => {
    setIsFullScreen(true);
    document.body.style.overflow = "hidden";
    gsap.to("#navbar, #bottom-navbar", {
      opacity: 0,
      duration: 0.3,
      delay: 0.3,
      stagger: 0.1,
      onComplete: () => {
        gsap.set("#navbar, #bottom-navbar", { display: "none" });
      },
    });
    lenis?.stop();
  };

  const stopFullScreen = () => {
    setIsFullScreen(false);
    document.body.style.overflow = "";
    gsap.set("#navbar, #bottom-navbar", { display: "flex" });
    gsap.to("#navbar, #bottom-navbar", {
      opacity: 1,
      duration: 0.4,
      delay: 0.2,
      stagger: 0.1,
    });
    lenis?.start();
  };

  return (
    <FullScreenContext.Provider value={{ isFullScreen, stopFullScreen, startFullScreen }}>
      {children}
    </FullScreenContext.Provider>
  );
}

export const useFullScreen = () => {
  const context = useContext(FullScreenContext);
  if (!context) {
    throw new Error("useFullScreen must be used within a FullScreenProvider");
  }

  return context;
};
