"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { VideoProject } from "@/types/project.type";
import { useFullScreen } from "@/providers/full-screen.provider";
import { Menos15Icon } from "@/components/icons/menos-15.icon";
import { Plus15Icon } from "@/components/icons/plus-15.icon";
import { isFormField } from "@/lib/dom";

type Props = {
  video: VideoProject;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onClose: () => void;
  // Touch mode: no mousemove — tapping the video toggles the controls, they
  // auto-hide after 2s, and the centered Play/Pause becomes tappable.
  touch?: boolean;
};

export function VideoController({ video, videoRef, onClose, touch = false }: Props) {
  const { stopFullScreen } = useFullScreen();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(() => videoRef.current?.muted ?? false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pauseRef = useRef<HTMLSpanElement>(null);
  const playRef = useRef<HTMLSpanElement>(null);
  const muteRef = useRef<HTMLSpanElement>(null);
  const unmuteRef = useRef<HTMLSpanElement>(null);
  const isInitialRender = useRef(true);
  const isInitialMuteRender = useRef(true);
  const isClosingRef = useRef(false);
  const visibleRef = useRef(true);

  const hideOverlay = () => {
    if (isClosingRef.current) return;
    visibleRef.current = false;
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    gsap.killTweensOf(wrapperRef.current);
    // pointer-events none immediately so a tap on the (now hidden) overlay
    // falls through to the root and brings the controls back.
    gsap.set(wrapperRef.current, { pointerEvents: "none" });
    gsap.to(wrapperRef.current, { opacity: 0, duration: 0.4, ease: "power3.inOut" });
  };

  const scheduleHide = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(hideOverlay, 2000);
  };

  const showOverlay = () => {
    if (isClosingRef.current) return;
    visibleRef.current = true;
    gsap.killTweensOf(wrapperRef.current);
    // pointer-events auto so the controls are interactive while visible.
    gsap.set(wrapperRef.current, { opacity: 1, pointerEvents: "auto" });
    scheduleHide();
  };

  // Entry animation; desktop also shows/hides on mousemove.
  useEffect(() => {
    gsap.fromTo(
      wrapperRef.current,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.5,
        ease: "power3.inOut",
        onComplete: scheduleHide,
      },
    );

    if (!touch) window.addEventListener("mousemove", showOverlay);
    return () => {
      if (!touch) window.removeEventListener("mousemove", showOverlay);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    setIsPlaying(!el.paused);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, [videoRef]);

  // Mask animation: mute/unmute
  useEffect(() => {
    if (isInitialMuteRender.current) {
      isInitialMuteRender.current = false;
      gsap.set(unmuteRef.current, { y: isMuted ? "0%" : "-100%" });
      gsap.set(muteRef.current, { y: isMuted ? "100%" : "0%" });
      return;
    }
    if (isMuted) {
      gsap.to(muteRef.current, { y: "-100%", duration: 0.4, ease: "power3.inOut" });
      gsap.fromTo(
        unmuteRef.current,
        { y: "100%" },
        { y: "0%", duration: 0.4, ease: "power3.inOut" },
      );
    } else {
      gsap.to(unmuteRef.current, { y: "-100%", duration: 0.4, ease: "power3.inOut" });
      gsap.fromTo(muteRef.current, { y: "100%" }, { y: "0%", duration: 0.4, ease: "power3.inOut" });
    }
  }, [isMuted]);

  // Mask animation: initial position + animate on isPlaying change
  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      gsap.set(pauseRef.current, { y: isPlaying ? "0%" : "-100%" });
      gsap.set(playRef.current, { y: isPlaying ? "100%" : "0%" });
      return;
    }
    if (isPlaying) {
      gsap.to(playRef.current, { y: "-100%", duration: 0.4, ease: "power3.inOut" });
      gsap.fromTo(
        pauseRef.current,
        { y: "100%" },
        { y: "0%", duration: 0.4, ease: "power3.inOut" },
      );
    } else {
      gsap.to(pauseRef.current, { y: "-100%", duration: 0.4, ease: "power3.inOut" });
      gsap.fromTo(playRef.current, { y: "100%" }, { y: "0%", duration: 0.4, ease: "power3.inOut" });
    }
  }, [isPlaying]);

  useEffect(() => {
    const tick = () => {
      const el = videoRef.current;
      if (el && el.duration) {
        setProgress((el.currentTime / el.duration) * 100);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [videoRef]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      seekToClientX(e.clientX);
    };
    const onMouseUp = () => setIsDragging(false);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging]);

  const seekToClientX = (clientX: number) => {
    const el = videoRef.current;
    const bar = progressBarRef.current;
    if (!el || !bar || !el.duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    el.currentTime = ratio * el.duration;
  };

  const setMute = () => {
    const el = videoRef.current;
    if (!el) return;
    gsap.killTweensOf(el, "volume");
    if (isMuted) {
      el.muted = false;
      el.volume = 0;
      setIsMuted(false);
      gsap.to(el, { volume: 1, duration: 0.4, ease: "power3.inOut" });
    } else {
      setIsMuted(true);
      gsap.to(el, {
        volume: 0,
        duration: 0.4,
        ease: "power3.inOut",
        onComplete: () => {
          el.muted = true;
          el.volume = 1;
        },
      });
    }
    scheduleHide();
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMute();
  };

  // Nudge volume (↑/↓). Always unmutes; the Mute/Unmute label follows via isMuted.
  const changeVolume = (delta: number) => {
    const el = videoRef.current;
    if (!el) return;
    gsap.killTweensOf(el, "volume");
    const current = el.muted ? 0 : el.volume;
    const target = Math.max(0, Math.min(1, current + delta));
    el.muted = false;
    el.volume = current;
    gsap.to(el, { volume: target, duration: 0.2, ease: "power2.out" });
    setIsMuted(target === 0);
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
    scheduleHide();
  };

  const close = () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    const el = videoRef.current;
    if (el) {
      if (el.paused) el.play().catch(() => {});
      gsap.killTweensOf(el, "volume");
      gsap.to(el, { volume: 0, duration: 0.5, ease: "power3.inOut" });
    }
    stopFullScreen();
    // Back to full opacity — legibility is handled by the gradient overlay
    // now, not a dimmed background video (0.4 was a leftover from that design).
    gsap.to(el, { opacity: 1, duration: 0.5, ease: "power3.inOut" });
    gsap.to(wrapperRef.current, {
      opacity: 0,
      duration: 0.5,
      ease: "power3.inOut",
      onComplete: () => {
        if (el) {
          el.muted = true;
          el.volume = 1;
        }
        onClose();
      },
    });
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    close();
  };

  // Keyboard shortcuts while in fullscreen: ← / → seek ±5s, Space toggles
  // play/pause, m toggles mute, Escape / f exit. Each keypress also reveals the
  // overlay. Routed through a ref so the listener (bound once) always sees the
  // latest closure (e.g. isMuted).
  const onKeyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  onKeyRef.current = (e: KeyboardEvent) => {
    if (isFormField(document.activeElement)) return;
    const el = videoRef.current;

    // 0–9 → jump to 0%–90% of the duration.
    if (el && el.duration && e.key >= "0" && e.key <= "9") {
      el.currentTime = (Number(e.key) / 10) * el.duration;
      showOverlay();
      return;
    }

    switch (e.key) {
      case "ArrowRight":
        if (el) el.currentTime += 5;
        break;
      case "ArrowLeft":
        if (el) el.currentTime -= 5;
        break;
      case "ArrowUp":
        e.preventDefault();
        changeVolume(0.1);
        break;
      case "ArrowDown":
        e.preventDefault();
        changeVolume(-0.1);
        break;
      case "Home":
        if (el) el.currentTime = 0;
        break;
      case "End":
        if (el && el.duration) el.currentTime = Math.max(0, el.duration - 0.1);
        break;
      case " ":
        e.preventDefault(); // stop the page from scrolling
        togglePlay();
        break;
      case "m":
      case "M":
        setMute();
        break;
      case "f":
      case "F":
      case "Escape":
        close();
        return;
      default:
        return;
    }
    showOverlay();
  };
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Touch: tap toggles the controls (show if hidden, hide if visible — a tap
  // on a control button stops propagation, so it never reaches here). Desktop:
  // tapping the video toggles play (mousemove drives the controls).
  const onRootClick = () => {
    if (touch) {
      if (visibleRef.current) hideOverlay();
      else showOverlay();
    } else {
      togglePlay();
    }
  };

  return (
    <div className="absolute inset-0 z-10 cursor-pointer text-white" onClick={onRootClick}>
      <div ref={wrapperRef} className="absolute inset-0" style={{ opacity: 0 }}>
        <div className="absolute inset-0 bg-black/40" />

        {/* Video title */}
        <div className="absolute top-0 left-0 py-3 px-4 z-10 text-xs tracking-tight uppercase text-left">
          {video.title}
        </div>

        {/* Mute/Unmute — bottom right */}
        <div className="absolute bottom-0 right-0 py-3 px-4 z-10">
          <button
            className="block text-xs tracking-tight uppercase text-right"
            onClick={toggleMute}
          >
            <span className="relative block overflow-hidden leading-none">
              <span ref={unmuteRef} className="block leading-none cursor-pointer!">
                Unmute
              </span>
              <span
                ref={muteRef}
                className="absolute top-0 left-0 w-full leading-none cursor-pointer!"
              >
                Mute
              </span>
            </span>
          </button>
        </div>

        {/* Close — top right */}
        <div className="absolute top-0 right-0 py-1.5 px-4 z-10">
          <button
            className="text-xs tracking-tight uppercase cursor-pointer!"
            onClick={handleClose}
          >
            Close
          </button>
        </div>

        {/* Play/pause — centered. Desktop: a hint (the video click toggles
            play). Touch: a real button (tap toggles the controls, so play
            needs its own target). */}
        <div
          className={`absolute inset-0 flex items-center justify-center ${touch ? "" : "pointer-events-none"}`}
        >
          <div
            onClick={
              touch
                ? (e) => {
                    e.stopPropagation();
                    togglePlay();
                  }
                : undefined
            }
            className="relative overflow-hidden leading-none text-sm tracking-tight uppercase text-center"
          >
            <span ref={pauseRef} className="block leading-none cursor-pointer!">
              Pause
            </span>
            <span
              ref={playRef}
              className="absolute top-0 left-0 w-full leading-none cursor-pointer!"
            >
              Play
            </span>
          </div>
        </div>

        {/* Bottom bar. stopPropagation so taps here don't toggle the overlay;
            reschedule the auto-hide so interacting keeps the controls up. */}
        <div
          className="absolute bottom-0 left-0 right-0 py-3 px-4 flex flex-col gap-2"
          onClick={(e) => {
            e.stopPropagation();
            scheduleHide();
          }}
        >
          {/* Progress bar */}
          <div
            ref={progressBarRef}
            className="w-full h-0.5 bg-white/15 rounded-full overflow-hidden cursor-pointer!"
            onMouseDown={(e) => {
              setIsDragging(true);
              seekToClientX(e.clientX);
            }}
            onClick={(e) => seekToClientX(e.clientX)}
          >
            <div
              className="h-full bg-white rounded-full cursor-pointer!"
              style={{
                width: `${progress}%`,
                transition: isDragging ? "none" : "width 0.2s linear",
              }}
            />
          </div>

          {/* seek buttons */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <button
                className="cursor-pointer!"
                onClick={(e) => {
                  e.stopPropagation();
                  if (videoRef.current) videoRef.current.currentTime -= 15;
                }}
              >
                <Menos15Icon />
              </button>
              <button
                className="cursor-pointer!"
                onClick={(e) => {
                  e.stopPropagation();
                  if (videoRef.current) videoRef.current.currentTime += 15;
                }}
              >
                <Plus15Icon />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
