"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { preloadAllAssets, preloadRemainingVideos } from "@/lib/preload-assets";
import { LoadingScreen } from "@/components/layout/loading-screen/loading-screen";
import { animateOutLoadingScreen } from "@/components/layout/loading-screen/loading-screen.anime";

const ROUTES = ["/", "/photography"];

type LoadingContextType = {
  isLoading: boolean;
  progress: number;
};

const loadingContextDefaultValue: LoadingContextType = {
  isLoading: true,
  progress: 0,
};

export const LoadingContext = createContext<LoadingContextType>(loadingContextDefaultValue);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    ROUTES.forEach((route) => router.prefetch(route));

    preloadAllAssets((loaded, total) => {
      setProgress(Math.round((loaded / total) * 100));
    }).then(() => {
      setIsLoading(false);
      animateOutLoadingScreen(() => setIsMounted(false));
      preloadRemainingVideos();
    });
  }, []);

  return (
    <LoadingContext.Provider value={{ isLoading, progress }}>
      {isMounted && <LoadingScreen />}
      {children}
    </LoadingContext.Provider>
  );
}

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};

export function PageGate({ children }: { children: React.ReactNode }) {
  const { isLoading } = useLoading();
  if (isLoading) return null;
  return <>{children}</>;
}
