"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

import { DelimitedText } from "@/components/shared/delimited-text";
import { mediaUrl } from "@/lib/media";
import { usePhotoProjects } from "@/providers/loading.provider";
import { usePhotoNav } from "@/providers/photo-nav.provider";
import { PhotoProject } from "@/types/project.type";

type AnimParams = {
  outgoingClipEnd: string;
  incomingClipStart: string;
  outgoingTextY: string;
  incomingTextY: string;
  target: PhotoProject;
};

// Same layout/size/style as #video-indicator-group, but for photo projects:
// cover = first photo, label = project name, updated as the gallery scrolls.
// The project change animates exactly like the video indicator (directional
// clip-path on the image + Y slide on the label).
export function PhotoIndicator() {
  const projects = usePhotoProjects();
  const { currentProjectId, scrollToRef } = usePhotoNav();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [displayed, setDisplayed] = useState<PhotoProject | null>(null);
  const [next, setNext] = useState<PhotoProject | null>(null);
  const isAnimating = useRef(false);
  const animParams = useRef<AnimParams | null>(null);

  const outgoingImgRef = useRef<HTMLImageElement>(null);
  const incomingImgRef = useRef<HTMLImageElement>(null);
  const outgoingTextRef = useRef<HTMLDivElement>(null);
  const incomingTextRef = useRef<HTMLDivElement>(null);

  const target = projects.find((p) => p.id === currentProjectId) ?? projects[0] ?? null;

  // Initialise (no animation) with the first known project.
  useEffect(() => {
    if (!displayed && target) setDisplayed(target);
  }, [target, displayed]);

  // Close the list on outside click.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // When the tracked project changes, kick off the directional transition.
  useEffect(() => {
    if (!target || !displayed) return;
    if (target.id === displayed.id) return;
    if (isAnimating.current) return;

    const currentIndex = projects.findIndex((p) => p.id === displayed.id);
    const nextIndex = projects.findIndex((p) => p.id === target.id);
    const goingForward = nextIndex > currentIndex;

    animParams.current = {
      outgoingClipEnd: goingForward ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
      incomingClipStart: goingForward ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
      outgoingTextY: goingForward ? "-150%" : "150%",
      incomingTextY: goingForward ? "150%" : "-150%",
      target,
    };
    isAnimating.current = true;
    setNext(target);
  }, [target, displayed, projects]);

  // Reset transforms once the DOM reflects the new displayed project.
  useLayoutEffect(() => {
    gsap.set(outgoingTextRef.current, { y: 0 });
    gsap.set(outgoingImgRef.current, { clearProps: "clipPath" });
  }, [displayed]);

  useLayoutEffect(() => {
    if (!next || !animParams.current) return;
    const { outgoingClipEnd, incomingClipStart, outgoingTextY, incomingTextY, target } =
      animParams.current;

    gsap.fromTo(
      outgoingImgRef.current,
      { clipPath: "inset(0% 0% 0% 0%)" },
      { clipPath: outgoingClipEnd, duration: 0.6, ease: "power3.inOut" },
    );
    gsap.fromTo(
      outgoingTextRef.current,
      { y: "0%" },
      { y: outgoingTextY, duration: 0.6, ease: "power3.inOut" },
    );
    gsap.fromTo(
      incomingImgRef.current,
      { clipPath: incomingClipStart },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power3.inOut" },
    );
    gsap.fromTo(
      incomingTextRef.current,
      { y: incomingTextY },
      {
        y: "0%",
        duration: 0.6,
        ease: "power3.inOut",
        onComplete: () => {
          setDisplayed(target);
          setNext(null);
          isAnimating.current = false;
        },
      },
    );
  }, [next]);

  return (
    <div
      ref={wrapperRef}
      id="photo-project-indicator"
      className="group relative h-full w-fit max-md:w-full max-md:h-20"
    >
      {displayed && (
        <>
          <PhotoProjectList
            projects={projects}
            currentId={(next ?? displayed).id}
            open={open}
            onPick={(id) => {
              scrollToRef.current(id);
              setOpen(false);
            }}
          />
          <div
            onClick={() => setOpen((prev) => !prev)}
            className="w-fit bg-white/10 p-2 h-full flex items-center backgrop-blured cursor-pointer! transition-colors duration-200 group-hover:bg-white/20 max-md:w-full"
          >
            <div className="relative h-full" style={{ aspectRatio: "1.5" }}>
              {displayed.photos[0] && (
                <img
                  ref={outgoingImgRef}
                  className="h-full w-full object-cover"
                  src={mediaUrl(displayed.photos[0].source)}
                  alt={displayed.name}
                />
              )}
              {next && next.photos[0] && (
                <img
                  ref={incomingImgRef}
                  className="absolute inset-0 h-full w-full object-cover"
                  src={mediaUrl(next.photos[0].source)}
                  alt={next.name}
                />
              )}
            </div>

            <div className="w-48 flex items-center justify-center overflow-hidden relative py-0.5 px-2 max-md:w-auto max-md:flex-1">
              <div ref={outgoingTextRef}>
                <DelimitedText className="cursor-pointer!">{displayed.name}</DelimitedText>
              </div>
              {next && (
                <div
                  ref={incomingTextRef}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <DelimitedText className="cursor-pointer!">{next.name}</DelimitedText>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// The dropdown list of photo projects (same reveal as VideoProjectDetails).
function PhotoProjectList({
  projects,
  currentId,
  open,
  onPick,
}: {
  projects: PhotoProject[];
  currentId: string;
  open: boolean;
  onPick: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-project]", containerRef.current);
      tlRef.current = gsap
        .timeline({ paused: true })
        .fromTo(
          containerRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.6, ease: "power3.inOut" },
        )
        .fromTo(
          items,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" },
          "-=0.3",
        );
      if (openRef.current) tlRef.current.progress(1);
    }, containerRef);
    return () => ctx.revert();
  }, [projects.length]);

  useLayoutEffect(() => {
    if (open) tlRef.current?.play();
    else tlRef.current?.reverse();
  }, [open]);

  return (
    <div
      ref={containerRef}
      style={{ opacity: 0, clipPath: "inset(100% 0% 0% 0%)" }}
      className={`absolute bottom-full left-0 w-full bg-white/10 backgrop-blured flex flex-col gap-2 p-4 pb-6 transition-colors duration-200 group-hover:bg-white/20 ${
        open ? "" : "pointer-events-none"
      }`}
    >
      {projects.map((project) => (
        <button
          key={project.id}
          data-project
          onClick={() => onPick(project.id)}
          className={`text-left text-sm uppercase tracking-tight cursor-pointer! transition-colors ${
            project.id === currentId ? "text-white" : "text-white/50 hover:text-white"
          }`}
        >
          {project.name}
        </button>
      ))}
    </div>
  );
}
