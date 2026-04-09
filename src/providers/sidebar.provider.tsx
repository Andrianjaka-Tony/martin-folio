"use client";

import { animateInSidebar, animateOutSidebar } from "@/components/layout/sidebar/sidebar.anime";
import { createContext, useContext, useState } from "react";

type SidebarContextType = {
  isOpened: boolean;
  open: () => void;
  close: () => void;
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
  const close = () => {
    setIsOpened(false);
    animateOutSidebar();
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
