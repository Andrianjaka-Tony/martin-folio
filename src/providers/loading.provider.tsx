"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { preloadAssets } from "@/lib/preload-assets";
import { mediaUrl } from "@/lib/media";
import { VideoProject, PhotoProject, ProjectCategory } from "@/types/project.type";
import { LoadingScreen } from "@/components/layout/loading-screen/loading-screen";
import { animateOutLoadingScreen } from "@/components/layout/loading-screen/loading-screen.anime";

const ROUTES = ["/", "/photography"];

type LoadingContextType = {
  isLoading: boolean;
  progress: number;
  projects: VideoProject[];
  photoProjects: PhotoProject[];
  categories: ProjectCategory[];
  videoCategories: ProjectCategory[];
  photoCategories: ProjectCategory[];
};

const loadingContextDefaultValue: LoadingContextType = {
  isLoading: true,
  progress: 0,
  projects: [],
  photoProjects: [],
  categories: [],
  videoCategories: [],
  photoCategories: [],
};

// content.json shape is transitioning: prefer the split pools, fall back to the
// legacy shared `categories` list (used for both) until it's fully removed.
function readCategories(data: {
  categories?: ProjectCategory[];
  videoCategories?: ProjectCategory[];
  photoCategories?: ProjectCategory[];
}) {
  const legacy = data.categories ?? [];
  return {
    categories: legacy,
    videoCategories: data.videoCategories ?? legacy,
    photoCategories: data.photoCategories ?? legacy,
  };
}

export const LoadingContext = createContext<LoadingContextType>(loadingContextDefaultValue);

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [photoProjects, setPhotoProjects] = useState<PhotoProject[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [videoCategories, setVideoCategories] = useState<ProjectCategory[]>([]);
  const [photoCategories, setPhotoCategories] = useState<ProjectCategory[]>([]);

  useEffect(() => {
    ROUTES.forEach((route) => router.prefetch(route));

    let cancelled = false;
    (async () => {
      let videos: VideoProject[] = [];
      let photos: PhotoProject[] = [];
      let cats = readCategories({});
      try {
        // Via mediaUrl so local dev pulls the LIVE content.json from prod
        // (NEXT_PUBLIC_MEDIA_BASE) instead of a stale public/content.json.
        // In prod the base is empty → same-origin /content.json.
        const res = await fetch(mediaUrl("/content.json"), { cache: "no-store" });
        const data = await res.json();
        videos = data.projects ?? [];
        photos = data.photoProjects ?? [];
        cats = readCategories(data);
      } catch {
        videos = [];
        photos = [];
      }
      if (cancelled) return;
      setProjects(videos);
      setPhotoProjects(photos);
      setCategories(cats.categories);
      setVideoCategories(cats.videoCategories);
      setPhotoCategories(cats.photoCategories);

      await preloadAssets(videos, photos, (done, total) =>
        setProgress(total ? Math.round((done / total) * 100) : 100),
      );
      if (cancelled) return;

      setIsLoading(false);
      animateOutLoadingScreen(() => setIsMounted(false));
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // The CMS edits content live: refetch silently whenever the tab regains
  // focus, so an admin change shows without a full reload of an open tab.
  useEffect(() => {
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(mediaUrl("/content.json"), { cache: "no-store" });
        const data = await res.json();
        const cats = readCategories(data);
        setProjects(data.projects ?? []);
        setPhotoProjects(data.photoProjects ?? []);
        setCategories(cats.categories);
        setVideoCategories(cats.videoCategories);
        setPhotoCategories(cats.photoCategories);
      } catch {
        // keep the current data on a failed refresh
      }
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        progress,
        projects,
        photoProjects,
        categories,
        videoCategories,
        photoCategories,
      }}
    >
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

export const useProjects = () => useLoading().projects;
export const usePhotoProjects = () => useLoading().photoProjects;
export const useCategories = () => useLoading().categories;
export const useVideoCategories = () => useLoading().videoCategories;
export const usePhotoCategories = () => useLoading().photoCategories;

export function PageGate({ children }: { children: React.ReactNode }) {
  const { isLoading } = useLoading();
  if (isLoading) return null;
  return <>{children}</>;
}
