"use client";

import { usePathname } from "next/navigation";

import { PhotoProject, VideoProject } from "@/types/project.type";
import { mediaUrl } from "@/lib/media";
import { useSidebar } from "@/providers/sidebar.provider";
import { usePhotoNav } from "@/providers/photo-nav.provider";
import { usePageTransition } from "@/lib/page-transition";

export function SidebarCard({ video }: { video: VideoProject }) {
  const pathname = usePathname();
  const { close } = useSidebar();
  const { push } = usePageTransition();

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

  return <SidebarCardShell image={video.placeholder} title={video.title} onClick={handleClick} />;
}

// Photo projects live in the same grid: clicking one scrolls the /photography
// gallery to the project (directly when already there, via ?p=<id> otherwise).
export function SidebarPhotoCard({ project }: { project: PhotoProject }) {
  const pathname = usePathname();
  const { close } = useSidebar();
  const { scrollToRef } = usePhotoNav();
  const { push } = usePageTransition();

  const handleClick = () => {
    if (pathname === "/photography") {
      scrollToRef.current(project.id);
      close();
    } else {
      close();
      push(`/photography?p=${project.id}`);
    }
  };

  const image = project.photos[0]?.source ?? "";
  return <SidebarCardShell image={image} title={project.name} onClick={handleClick} />;
}

function SidebarCardShell({
  image,
  title,
  onClick,
}: {
  image: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="project-card group/card relative block w-full cursor-pointer! overflow-hidden text-left"
      style={{ aspectRatio: 232 / 220, opacity: 0 }}
    >
      <img
        src={mediaUrl(image)}
        alt={title}
        className="w-full h-full object-cover"
        style={{ aspectRatio: 232 / 220 }}
      />

      {/* Grayscale layer: hovering a card greys all the others (the grid is
          group/grid, triggered by a card hover only — not the gaps) — except
          the one being hovered (group/card overrides). pointer-fine: keeps it
          off on touch devices, where a tap "sticks" the hover state. */}
      <div className="pointer-events-none absolute inset-0 opacity-0 backdrop-grayscale transition-opacity duration-300 pointer-fine:group-has-[button:hover]/grid:opacity-100 group-hover/card:opacity-0!" />

      <div className="absolute top-0 left-0 h-full w-full bg-linear-to-t from-black to-transparent flex items-end p-2">
        {/* Masked title: duplicate sliding up on hover (cf. video-controller). */}
        <span className="relative block overflow-hidden leading-none uppercase">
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
