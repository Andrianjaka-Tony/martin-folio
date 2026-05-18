"use client";

import { animateInSidebar, animateOutSidebar } from "@/components/layout/sidebar/sidebar.anime";
import { View } from "@/components/layout/sidebar/sidebar.type";
import { createContext, useContext, useState } from "react";

type SidebarContextType = {
  isOpened: boolean;
  view: View;
  setView: (view: View) => void;
  open: (view?: View) => void;
  close: (onComplete?: () => void) => void;
};

const sidebarContextDefaultValue: SidebarContextType = {
  isOpened: false,
  view: "projects",
  setView: () => {},
  open: () => {},
  close: () => {},
};

export const SidebarContext = createContext<SidebarContextType>(sidebarContextDefaultValue);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpened, setIsOpened] = useState(false);
  const [view, setView] = useState<View>("projects");

  const open = (targetView: View = "projects") => {
    setView(targetView);
    setIsOpened(true);
    animateInSidebar(view);
  };
  const close = (onComplete?: () => void) => {
    setIsOpened(false);
    animateOutSidebar(() => {
      setView("projects");
      onComplete?.();
    });
  };

  return (
    <SidebarContext.Provider value={{ isOpened, view, setView, open, close }}>
      {children}
    </SidebarContext.Provider>
  );
}

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within an SidebarProvider");
  }
  return context;
};
