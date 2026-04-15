"use client";

import { animateInSidebar, animateOutSidebar } from "@/components/layout/sidebar/sidebar.anime";
import { createContext, useContext, useState } from "react";

type SidebarContextType = {
  isOpened: boolean;
  open: () => void;
  close: (onComplete?: () => void) => void;
};

const sidebarContextDefaultValue: SidebarContextType = {
  isOpened: false,
  open: () => {},
  close: () => {},
};

export const SidebarContext = createContext<SidebarContextType>(sidebarContextDefaultValue);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpened, setIsOpened] = useState(false);

  const open = () => {
    setIsOpened(true);
    animateInSidebar();
  };
  const close = (onComplete?: () => void) => {
    setIsOpened(false);
    animateOutSidebar(onComplete);
  };

  return (
    <SidebarContext.Provider value={{ isOpened, open, close }}>{children}</SidebarContext.Provider>
  );
}

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within an SidebarProvider");
  }
  return context;
};
