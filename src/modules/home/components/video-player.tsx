"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";

import { FullScreenIcon } from "@/components/icons/full-screen.icon";
import { VideoController } from "@/modules/home/components/video-controller";

import { VideoProject } from "@/types/project.type";
import { useFullScreen } from "@/providers/full-screen.provider";
import { useSidebar } from "@/providers/sidebar.provider";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { getAsset } from "@/lib/preload-assets";
import { mediaUrl, videoVariant } from "@/lib/media";
import { isFormField } from "@/lib/dom";

type Props = { video: VideoProject; isActive: boolean };
export function VideoPlayer({ video, isActive }: Props) {
  const { isFullScreen, startFullScreen, stopFullScreen } = useFullScreen();
  const { close: closeSidebar } = useSidebar();
  const isMobile = useIsMobile();
  const [showController, setShowController] = useState(false);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const containerRef = useRef(null);
  const videoSlotRef = useRef<HTMLDivElement>(null);
  const modalSlotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // The bottom-nav indicator broadcasts whether the project info panel is
  // open: while it is, the old uniform dim veil comes back over the video.
  const [infoOpen, setInfoOpen] = useState(false);
  useEffect(() => {
    const onInfo = (e: Event) => setInfoOpen(Boolean((e as CustomEvent).detail));
    window.addEventListener("video-info", onInfo as EventListener);
    return () => window.removeEventListener("video-info", onInfo as EventListener);
  }, []);

  const { scrollYProgress: progress } = useScroll({
    target: containerRef,
    offset: ["0 1", "1 0"],
  });
  const y = useTransform(progress, [0, 1], [-30, 30]);
  const yTemplate = useMotionTemplate`${y}vh`;

  const enterFullScreen = () => {
    closeSidebar();
    startFullScreen();
    setShowController(true);
    if (videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 0;
      gsap.to(videoRef.current, { volume: 1, duration: 0.6, ease: "power3.inOut" });
    }
    gsap.to(videoRef.current, { opacity: 1, duration: 0.6, ease: "power3.inOut" });
    gsap.to(`#${video.id}-fs-icon`, {
      opacity: 0,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.set(`#${video.id}-fs-icon`, { display: "none" });
      },
    });
  };

  // Called in VideoController's onComplete — visual cleanup only, stopFullScreen already fired
  const handleControllerClose = () => {
    setShowController(false);
    gsap.set(`#${video.id}-fs-icon`, { display: "block" });
    gsap.to(`#${video.id}-fs-icon`, { opacity: 1, duration: 0.5, ease: "power3.inOut" });
  };

  const toggleFullScreen = () => {
    // Phone: reuse the already-loaded, playing element in a compact modal.
    // Unmuting here (inside the tap gesture) is what makes the sound work,
    // exactly like enterFullScreen does on desktop.
    if (isMobile) {
      closeSidebar();
      startFullScreen();
      const el = videoRef.current;
      if (el) {
        el.muted = false;
        el.volume = 0;
        gsap.to(el, { volume: 1, duration: 0.6, ease: "power3.inOut" });
        el.play().catch(() => {});
      }
      setMobileModalOpen(true);
      return;
    }
    if (isFullScreen) {
      if (videoRef.current) videoRef.current.muted = true;
      stopFullScreen();
      handleControllerClose();
    } else {
      enterFullScreen();
    }
  };

  // Fullscreen toggle relayed from the bottom-nav's mobile button. Latest
  // closure kept in a ref so the listener never goes stale.
  const toggleFullScreenRef = useRef(toggleFullScreen);
  toggleFullScreenRef.current = toggleFullScreen;
  useEffect(() => {
    if (!isActive) return;
    const onToggle = () => toggleFullScreenRef.current();
    window.addEventListener("toggle-fullscreen", onToggle);
    return () => window.removeEventListener("toggle-fullscreen", onToggle);
  }, [isActive]);

  // Move the live element back to its background slot before the modal unmounts.
  const closeMobileModal = () => {
    const el = videoRef.current;
    const slot = videoSlotRef.current;
    if (el && slot) {
      el.muted = true;
      el.className = "absolute w-full h-full object-cover";
      slot.appendChild(el);
    }
    setMobileModalOpen(false);
    stopFullScreen();
  };

  // When the modal opens, relocate the live element into its centered box.
  useEffect(() => {
    if (!mobileModalOpen) return;
    const el = videoRef.current;
    const slot = modalSlotRef.current;
    if (el && slot) {
      el.className = "absolute inset-0 w-full h-full object-cover";
      slot.appendChild(el);
    }
  }, [mobileModalOpen]);

  useEffect(() => {
    const slot = videoSlotRef.current;
    if (!slot) return;

    const cached = getAsset(video.source) as HTMLVideoElement | null;
    const el = cached ?? document.createElement("video");

    if (!cached) {
      el.src = mediaUrl(videoVariant(video.source));
      // Inactive players must not fetch anything on touch devices: every byte
      // competes with the active video on a mobile link. Desktop keeps
      // metadata (cheap, and the cache usually covers it anyway).
      el.preload = window.matchMedia("(pointer: coarse)").matches ? "none" : "metadata";
    }
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    // Full opacity: the legibility treatment is the gradient overlay below,
    // not a dimmed video anymore.
    el.className = "absolute w-full h-full object-cover";

    slot.appendChild(el);
    videoRef.current = el;

    return () => {
      el.pause();
      if (el.parentNode === slot) slot.removeChild(el);
      videoRef.current = null;
    };
  }, [video.source]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (!isActive) {
      el.pause();
      return;
    }

    el.preload = "auto";
    if (el.readyState === 0) el.load();

    // iOS refuses play() for many reasons (data not ready yet on a slow link,
    // media-element budget, Low Power Mode) and rejects silently. Keep kicking
    // the muted background video until it actually plays: when data lands, on
    // a heartbeat, and on any touch (a user gesture lifts autoplay refusals).
    // Muted-only, so a deliberate pause in the unmuted fullscreen/modal
    // player is never overridden.
    const kick = () => {
      if (el.paused && el.muted) el.play().catch(() => {});
    };
    kick();
    el.addEventListener("canplay", kick);
    window.addEventListener("touchend", kick);
    const heartbeat = window.setInterval(kick, 1500);

    return () => {
      el.removeEventListener("canplay", kick);
      window.removeEventListener("touchend", kick);
      window.clearInterval(heartbeat);
    };
  }, [isActive]);

  // "F" enters fullscreen. Only attached for the visible video and only while
  // NOT already in fullscreen (and on desktop): the cleanup removes it the
  // moment we enter, so it never collides with VideoController's own "f"/Escape
  // exit listener — only one of the two is ever bound at a time.
  useEffect(() => {
    if (!isActive || isFullScreen || isMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFormField(document.activeElement)) return;
      if (e.key === "f" || e.key === "F" || e.key === "Enter") {
        e.preventDefault();
        enterFullScreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, isFullScreen, isMobile]);

  return (
    <div
      ref={containerRef}
      id={video.id}
      className="bg-black relative w-full h-full overflow-hidden"
    >
      <motion.div className="relative w-full h-full" style={{ y: yTemplate }}>
        <div ref={videoSlotRef} className="absolute inset-0 w-full h-full" />
      </motion.div>

      {/* Legibility gradient (transparent top → black bottom), replacing the
          old uniform 40% dim; hidden in fullscreen to enjoy the video. */}
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/0 via-black/20 to-black/80 transition-opacity duration-500"
        style={{ opacity: isFullScreen ? 0 : 1 }}
      />
      {/* Dim veil, back only while the project info panel is open. */}
      <div
        className="pointer-events-none absolute inset-0 bg-black/60 transition-opacity duration-300"
        style={{ opacity: infoOpen && !isFullScreen ? 1 : 0 }}
      />

      {showController && (
        <VideoController video={video} videoRef={videoRef} onClose={handleControllerClose} />
      )}

      {/* Mobile: the fullscreen button lives in the bottom-nav's top line
          (see bottom-nav.tsx), which dispatches "toggle-fullscreen". */}
      <div
        id={`${video.id}-fs-icon`}
        className="absolute bottom-3 left-4 tracking-tight uppercase text-2xl max-md:hidden"
      >
        <FullScreenIcon onClick={toggleFullScreen} className="h-6 w-6 cursor-pointer!" />
      </div>

      {mobileModalOpen && (
        <div className="fixed inset-0 z-40 bg-black flex items-center justify-center">
          {/* max-w caps the 16/9 box so its height never exceeds 92dvh (landscape phones) */}
          <div className="relative w-[92vw] max-w-[calc(92dvh*16/9)] aspect-video overflow-hidden bg-black">
            <div ref={modalSlotRef} className="absolute inset-0 w-full h-full" />
            <VideoController
              video={video}
              videoRef={videoRef}
              onClose={closeMobileModal}
              autoHide={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
