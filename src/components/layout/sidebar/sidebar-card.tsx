"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { PhotoProject, VideoProject } from "@/types/project.type";
import { mediaUrl, videoVariant } from "@/lib/media";
import { useSidebar } from "@/providers/sidebar.provider";
import { usePhotoNav } from "@/providers/photo-nav.provider";
import { usePageTransition } from "@/lib/page-transition";

export function SidebarCard({ video }: { video: VideoProject }) {
  const pathname = usePathname();
  const { close } = useSidebar();
  const { push } = usePageTransition();

  // YouTube-like preview: the (mobile-variant) video mounts on first hover,
  // then plays/pauses on subsequent hovers — never re-fetched.
  const [hovered, setHovered] = useState(false);
  const [videoMounted, setVideoMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (hovered) el.play().catch(() => {});
    else el.pause();
  }, [hovered]);

  const handleClick = () => {
    if (pathname === "/") {
      // Already on the home gallery: jump straight to the video behind the
      // closing sidebar.
      window.dispatchEvent(new CustomEvent("goto-video", { detail: video.id }));
      close();
    } else {
      // Elsewhere (e.g. /photography): close the sidebar and navigate home with
      // the page transition, carrying the target video as a URL param the
      // gallery reads on arrival.
      close();
      push(`/?v=${video.id}`);
    }
  };

  return (
    <SidebarCardShell
      title={video.title}
      onClick={handleClick}
      onEnter={() => {
        setVideoMounted(true);
        setHovered(true);
      }}
      onLeave={() => setHovered(false)}
    >
      <img
        src={mediaUrl(video.placeholder)}
        alt={video.title}
        className="w-full h-full object-cover"
        style={{ aspectRatio: 232 / 220 }}
      />
      {videoMounted && (
        <video
          ref={videoRef}
          src={mediaUrl(videoVariant(video.source))}
          muted
          loop
          playsInline
          autoPlay
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
          style={{ opacity: hovered ? 1 : 0 }}
        />
      )}
    </SidebarCardShell>
  );
}

// Photo projects live in the same grid: clicking one scrolls the /photography
// gallery to the project (directly when already there, via ?p=<id> otherwise).
// Hover = fast hard-cut slideshow of the project's photos (0.5s per photo).
const SLIDESHOW_INTERVAL_MS = 250;

export function SidebarPhotoCard({ project }: { project: PhotoProject }) {
  const pathname = usePathname();
  const { close } = useSidebar();
  const { scrollToRef } = usePhotoNav();
  const { push } = usePageTransition();

  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const preloaded = useRef(false);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIndex(0);
  };
  useEffect(() => stop, []);

  const start = () => {
    if (project.photos.length < 2) return;
    if (!preloaded.current) {
      preloaded.current = true;
      project.photos.forEach((ph) => {
        const img = new Image();
        img.src = mediaUrl(ph.source);
      });
    }
    timerRef.current = window.setInterval(
      () => setIndex((i) => (i + 1) % project.photos.length),
      SLIDESHOW_INTERVAL_MS,
    );
  };

  const handleClick = () => {
    if (pathname === "/photography") {
      scrollToRef.current(project.id);
      close();
    } else {
      close();
      push(`/photography?p=${project.id}`);
    }
  };

  const source = project.photos[index]?.source ?? project.photos[0]?.source ?? "";
  return (
    <SidebarCardShell title={project.name} onClick={handleClick} onEnter={start} onLeave={stop}>
      <img
        src={mediaUrl(source)}
        alt={project.name}
        className="w-full h-full object-cover"
        style={{ aspectRatio: 232 / 220 }}
      />
    </SidebarCardShell>
  );
}

function SidebarCardShell({
  title,
  onClick,
  onEnter,
  onLeave,
  children,
}: {
  title: string;
  onClick: () => void;
  onEnter?: () => void;
  onLeave?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="project-card group/card relative block w-full cursor-pointer! overflow-hidden text-left"
      style={{ aspectRatio: 232 / 220, opacity: 0 }}
    >
      {children}

      <div className="absolute top-0 left-0 h-full w-full bg-linear-to-t from-black to-transparent flex items-end p-2">
        {/* Masked title: duplicate sliding up on hover (cf. video-controller). */}
        <span className="relative block overflow-hidden leading-none uppercase text-white">
          <span className="block leading-none transition-transform duration-300 ease-out group-hover/card:-translate-y-full">
            {title}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 block leading-none translate-y-full transition-transform duration-300 ease-out group-hover/card:translate-y-0"
          >
            {title}
          </span>
        </span>
      </div>
    </button>
  );
}
