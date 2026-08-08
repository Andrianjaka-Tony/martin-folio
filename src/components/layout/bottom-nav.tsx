"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { DelimitedText } from "@/components/shared/delimited-text";
import { FullScreenIcon } from "@/components/icons/full-screen.icon";
import { VideoProjectDetails } from "@/components/layout/video-project-details";
import { PhotoIndicator } from "@/components/layout/photo-indicator";
import { NavLinks } from "@/components/layout/navbar";
import { mediaUrl } from "@/lib/media";
import { onNavigationStart, TRANSITION_DURATION, TRANSITION_EASE } from "@/lib/page-transition";
import { useSidebar } from "@/providers/sidebar.provider";
import { useLoading, useProjects } from "@/providers/loading.provider";
import { useVideoNav } from "@/providers/video-nav.provider";
import { VideoProject } from "@/types/project.type";

const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

// Whichever indicator is mounted. Targeted by selector rather than a wrapper
// element: an extra wrapper changed the width constraints and broke
// DelimitedText's line measurement.
const INDICATORS = "#video-indicator-group, #photo-project-indicator";

type AnimParams = {
  outgoingClipEnd: string;
  incomingClipStart: string;
  outgoingTextY: string;
  incomingTextY: string;
  targetVideo: VideoProject;
};

export function BottomNav() {
  const pathname = usePathname();
  const isPhotography = pathname === "/photography";
  const { open } = useSidebar();
  const { isLoading } = useLoading();
  const { video: navVideo } = useVideoNav();
  const allProjects = useProjects();
  const PROJECTS = useMemo(
    () => allProjects.filter((p): p is VideoProject => p.type === "video"),
    [allProjects],
  );
  const loaderWasShown = useRef(isLoading);

  const [displayedVideo, setDisplayedVideo] = useState<VideoProject | null>(null);
  const [nextVideo, setNextVideo] = useState<VideoProject | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  // The indicator sits outside #content, so a route change swapped it
  // instantly while the page cross-faded. Hold the displayed one until the
  // route lands, so the swap happens while it's faded out.
  const [displayedIsPhotography, setDisplayedIsPhotography] = useState(isPhotography);
  const isFirstSwap = useRef(true);

  const indicatorWrapperRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  const animParams = useRef<AnimParams | null>(null);
  const outgoingImgRef = useRef<HTMLImageElement>(null);
  const incomingImgRef = useRef<HTMLImageElement>(null);
  const outgoingTextRef = useRef<HTMLDivElement>(null);
  const incomingTextRef = useRef<HTMLDivElement>(null);

  // Initialise the indicator with the first video once content has loaded.
  useEffect(() => {
    if (!displayedVideo && PROJECTS.length) setDisplayedVideo(PROJECTS[0]);
  }, [PROJECTS, displayedVideo]);

  // Fade the indicator out the moment a page transition starts, in sync with
  // #content. The swap itself waits for the route to land.
  useEffect(
    () =>
      onNavigationStart(() => {
        gsap.to(INDICATORS, {
          opacity: 0,
          duration: TRANSITION_DURATION,
          ease: TRANSITION_EASE,
        });
      }),
    [],
  );

  useEffect(() => {
    if (displayedIsPhotography !== isPhotography) setDisplayedIsPhotography(isPhotography);
  }, [isPhotography, displayedIsPhotography]);

  // Runs once the swapped indicator is in the DOM: start hidden (before paint)
  // and fade it back in.
  useLayoutEffect(() => {
    if (isFirstSwap.current) {
      isFirstSwap.current = false;
      return;
    }
    gsap.set(INDICATORS, { opacity: 0 });
    gsap.to(INDICATORS, {
      opacity: 1,
      duration: TRANSITION_DURATION,
      ease: TRANSITION_EASE,
    });
  }, [displayedIsPhotography]);

  useEffect(() => {
    if (!detailsOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!indicatorWrapperRef.current?.contains(e.target as Node)) setDetailsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [detailsOpen]);

  // Tell the video players whether the info panel is open: they bring back
  // the dim veil over the video while it is.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("video-info", { detail: detailsOpen }));
  }, [detailsOpen]);

  useEffect(() => {
    if (isLoading) return;
    const delay = loaderWasShown.current ? DELAY_AFTER_LOADER : DELAY_DEFAULT;
    gsap.fromTo(
      "#bottom-navbar",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.inOut", delay },
    );
  }, [isLoading]);

  useEffect(() => {
    if (!navVideo || !displayedVideo) return;
    if (navVideo.id === displayedVideo.id) return;
    if (isAnimating.current) return;

    const currentIndex = PROJECTS.findIndex((p) => p.id === displayedVideo.id);
    const nextIndex = PROJECTS.findIndex((p) => p.id === navVideo.id);
    const goingForward = nextIndex > currentIndex;

    animParams.current = {
      outgoingClipEnd: goingForward ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
      incomingClipStart: goingForward ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
      outgoingTextY: goingForward ? "-150%" : "150%",
      incomingTextY: goingForward ? "150%" : "-150%",
      targetVideo: navVideo,
    };

    isAnimating.current = true;
    setNextVideo(navVideo);
  }, [navVideo, displayedVideo, PROJECTS]);

  // Runs after React updates the DOM with the new displayedVideo — safe to reset transforms here
  useLayoutEffect(() => {
    gsap.set(outgoingTextRef.current, { y: 0, opacity: 1 });
    gsap.set(outgoingImgRef.current, { clearProps: "clipPath" });
  }, [displayedVideo]);

  useLayoutEffect(() => {
    if (!nextVideo || !animParams.current) return;
    const { outgoingClipEnd, incomingClipStart, outgoingTextY, incomingTextY, targetVideo } =
      animParams.current;

    gsap.fromTo(
      outgoingImgRef.current,
      { clipPath: "inset(0% 0% 0% 0%)" },
      { clipPath: outgoingClipEnd, duration: 0.6, delay: 0.2, ease: "power3.inOut" },
    );
    gsap.fromTo(
      outgoingTextRef.current,
      { y: "0%", opacity: 1 },
      { y: outgoingTextY, opacity: 0, duration: 0.6, delay: 0.2, ease: "power3.inOut" },
    );
    gsap.fromTo(
      incomingImgRef.current,
      { clipPath: incomingClipStart },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, delay: 0.2, ease: "power3.inOut" },
    );
    gsap.fromTo(
      incomingTextRef.current,
      { y: incomingTextY, opacity: 0 },
      {
        y: "0%",
        opacity: 1,
        duration: 0.6,
        delay: 0.2,
        ease: "power3.inOut",
        onComplete: () => {
          setDisplayedVideo(targetVideo);
          setNextVideo(null);
          isAnimating.current = false;
        },
      },
    );
  }, [nextVideo]);

  return (
    <nav
      id="bottom-navbar"
      style={{ opacity: 0 }}
      className="fixed z-10 bottom-2.5 right-4 w-fit h-20 flex gap-1 items-center text-xs tracking-tight uppercase max-md:left-2 max-md:right-2 max-md:bottom-2 max-md:w-auto max-md:h-auto max-md:flex-col max-md:items-stretch"
    >
      {/* Mobile top line: nav links on the left, fullscreen (home only) on the
          right. The button lives here but the active VideoPlayer executes the
          toggle — the synchronous CustomEvent keeps the tap's user-activation,
          which iOS requires to unmute. */}
      <div className="hidden max-md:flex items-end justify-between w-full pb-1 max-md:text-sm">
        <NavLinks />
        {!isPhotography && (
          <FullScreenIcon
            onClick={() => window.dispatchEvent(new CustomEvent("toggle-fullscreen"))}
            className="h-6 w-6 cursor-pointer!"
          />
        )}
      </div>

      {displayedIsPhotography ? (
        <PhotoIndicator />
      ) : (
        <div
          ref={indicatorWrapperRef}
          id="video-indicator-group"
          className="group relative h-full w-fit max-md:w-full max-md:h-20"
        >
          {displayedVideo && (
            <>
              <VideoProjectDetails
                details={displayedVideo.details}
                open={detailsOpen}
                onClose={() => setDetailsOpen(false)}
              />
              <div
                id="video-indicator"
                onClick={() => setDetailsOpen((prev) => !prev)}
                className="w-fit bg-white/10 p-2 h-full flex items-center backgrop-blured cursor-pointer! transition-colors duration-200 group-hover:bg-white/20 max-md:w-full"
              >
                <div className="relative h-full" style={{ aspectRatio: "1.5" }}>
                  <img
                    ref={outgoingImgRef}
                    className="h-full w-full object-cover"
                    src={mediaUrl(displayedVideo.placeholder)}
                    alt={displayedVideo.title}
                  />
                  {nextVideo && (
                    <img
                      ref={incomingImgRef}
                      className="absolute inset-0 h-full w-full object-cover"
                      src={mediaUrl(nextVideo.placeholder)}
                      alt={nextVideo.title}
                    />
                  )}
                </div>

                {/* Both title layers are absolute, full-size and flex-centered
                    so they stay centered whatever their measured width (no
                    left-then-recenter glitch), and the container keeps the
                    indicator's full height via self-stretch — so a 2-line
                    title isn't clipped by a box sized for a 1-line one. */}
                <div className="w-48 self-stretch relative overflow-hidden max-md:w-auto max-md:flex-1">
                  <div
                    ref={outgoingTextRef}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="max-w-60 md:max-w-40">
                      <DelimitedText className="cursor-pointer! text-center">
                        {displayedVideo.title}
                      </DelimitedText>
                    </div>
                  </div>
                  {nextVideo && (
                    <div
                      ref={incomingTextRef}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="max-w-60 md:max-w-40">
                        <DelimitedText className="cursor-pointer! text-center">
                          {nextVideo.title}
                        </DelimitedText>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <div className="md:contents max-md:flex max-md:gap-1 max-md:w-full">
        <div
          onClick={() => open("projects")}
          className="bg-white/10 px-8 h-full flex items-center justify-center backgrop-blured cursor-pointer! duration-200 hover:bg-white/20 max-md:flex-1 max-md:h-20 max-md:px-0"
        >
          <DelimitedText className="cursor-pointer!">All projects</DelimitedText>
        </div>
        <div
          onClick={() => open("contact")}
          className="bg-white/10 px-8 h-full flex items-center justify-center backgrop-blured cursor-pointer! duration-200 hover:bg-white/20 max-md:flex-1 max-md:h-20 max-md:px-0"
        >
          <DelimitedText className="cursor-pointer!">Contact</DelimitedText>
        </div>
      </div>
    </nav>
  );
}
