"use client";

import { useEffect } from "react";

// Firefox ignores -webkit-user-drag (globals.css), so image dragging is also
// blocked at the source: any dragstart originating from an <img> is cancelled.
export function NoImageDrag() {
  useEffect(() => {
    const onDragStart = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement) e.preventDefault();
    };
    document.addEventListener("dragstart", onDragStart);
    return () => document.removeEventListener("dragstart", onDragStart);
  }, []);
  return null;
}
