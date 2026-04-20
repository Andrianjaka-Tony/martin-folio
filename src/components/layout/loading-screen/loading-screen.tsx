"use client";

import { useContext } from "react";
import { LoadingContext } from "@/providers/loading.provider";
import { LogoDrawing } from "@/components/layout/loading-screen/logo-drawing";

export function LoadingScreen() {
  const { progress } = useContext(LoadingContext);

  return (
    <div
      id="loading-screen"
      className="fixed inset-0 z-50 bg-black flex items-center justify-center"
      style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
    >
      <LogoDrawing progress={progress} />

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <div className="w-[200px] h-[2px] bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full"
            style={{
              width: `${progress}%`,
              transition: "width 0.3s ease",
            }}
          />
        </div>
        {/* <span className="text-xs uppercase tracking-tight text-white/60">{progress}</span> */}
      </div>
    </div>
  );
}
