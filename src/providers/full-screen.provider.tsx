"use client";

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
    lenis?.stop();
  };

  const stopFullScreen = () => {
    setIsFullScreen(false);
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
