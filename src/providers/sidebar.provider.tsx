"use client";

import { animateInSidebar, animateOutSidebar } from "@/components/layout/sidebar/sidebar.anime";
import { View } from "@/components/layout/sidebar/sidebar.type";
import { createContext, useContext, useRef, useState } from "react";

type SidebarContextType = {
  isOpened: boolean;
  view: View;
  setView: (view: View) => void;
  open: (view?: View) => void;
  close: (onComplete?: () => void) => void;
  // true when the current view was reached by opening the sidebar from closed
  // (vs. switching view while already open) — used to delay the contact reveal
  // until after the open animation, so the text stagger isn't masked by it.
  openedFreshRef: React.RefObject<boolean>;
};

const sidebarContextDefaultValue: SidebarContextType = {
  isOpened: false,
  view: "projects",
  setView: () => {},
  open: () => {},
  close: () => {},
  openedFreshRef: { current: false },
};

export const SidebarContext = createContext<SidebarContextType>(sidebarContextDefaultValue);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpened, setIsOpened] = useState(false);
  const [view, setView] = useState<View>("projects");
  const openedFreshRef = useRef(false);

  const open = (targetView: View = "projects") => {
    openedFreshRef.current = true;
    setView(targetView);
    setIsOpened(true);
    animateInSidebar(targetView);
  };
  // View switch while the sidebar is already open (e.g. footer About/Projects).
  const changeView = (targetView: View) => {
    openedFreshRef.current = false;
    setView(targetView);
  };
  const close = (onComplete?: () => void) => {
    setIsOpened(false);
    animateOutSidebar(() => {
      setView("projects");
      onComplete?.();
    });
  };

  return (
    <SidebarContext.Provider
      value={{ isOpened, view, setView: changeView, open, close, openedFreshRef }}
    >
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
