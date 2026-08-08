"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { X } from "lucide-react";
import { Photo } from "@/types/project.type";
import { mediaUrl } from "@/lib/media";

gsap.registerPlugin(CustomEase);

// Same feel as the photography grid fade-in (rise from below + de-blur).
const ENTRANCE_EASE = "M0,0 C0.48,0.02 0.16,1.01 1,1";
const CHANGE = 0.4; // per spec: image-change tweens cap at 0.4s each.

type Props = {
  photos: Photo[];
  startIndex: number;
  onClose: () => void;
};

// Fullscreen lightbox for the photography gallery. The image is shown at its
// natural size, contained within the viewport (never cropped/upscaled).
// Navigation loops infinitely over the current project's photos; a single
// photo disables prev/next. Left screen half = previous, right half = next.
export function PhotoLightbox({ photos, startIndex, onClose }: Props) {
  const count = photos.length;
  const [displayed, setDisplayed] = useState(startIndex);
  const [incoming, setIncoming] = useState<number | null>(null);
  const animating = useRef(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const displayedImgRef = useRef<HTMLImageElement>(null);
  const incomingImgRef = useRef<HTMLImageElement>(null);

  // Entrance: whole overlay fades in; the image rises from the bottom with a
  // de-blur, mirroring the gallery's fade-in.
  useLayoutEffect(() => {
    gsap.set(rootRef.current, { opacity: 0 });
    gsap.to(rootRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" });
    gsap.fromTo(
      displayedImgRef.current,
      { y: 80, opacity: 0, filter: "blur(40px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.5, ease: ENTRANCE_EASE },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (dir: 1 | -1) => {
    if (count <= 1 || animating.current) return;
    animating.current = true;
    setIncoming((displayed + dir + count) % count);
  };
  // Latest closure for the (once-bound) key handler.
  const goRef = useRef(go);
  goRef.current = go;

  // Cross-fade with blur when the incoming image mounts.
  useLayoutEffect(() => {
    if (incoming === null) return;
    gsap.to(displayedImgRef.current, {
      opacity: 0,
      filter: "blur(40px)",
      duration: CHANGE,
      ease: "power2.inOut",
    });
    gsap.fromTo(
      incomingImgRef.current,
      { opacity: 0, filter: "blur(40px)" },
      {
        opacity: 1,
        filter: "blur(0px)",
        duration: CHANGE,
        ease: "power2.inOut",
        onComplete: () => {
          setDisplayed(incoming);
          setIncoming(null);
          animating.current = false;
        },
      },
    );
  }, [incoming]);

  // Keyboard: ← / → navigate (looping), Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goRef.current(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goRef.current(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={rootRef} className="fixed inset-0 z-50 bg-black" style={{ opacity: 0 }}>
      {/* Click zones: left half = previous, right half = next. */}
      <button
        type="button"
        aria-label="Image précédente"
        onClick={() => go(-1)}
        className="absolute left-0 top-0 h-full w-1/2 cursor-pointer!"
      />
      <button
        type="button"
        aria-label="Image suivante"
        onClick={() => go(1)}
        className="absolute right-0 top-0 h-full w-1/2 cursor-pointer!"
      />

      {/* Images: natural size, contained. pointer-events-none so clicks fall
          through to the zones behind. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-[5vw]">
        <img
          key={`d-${displayed}`}
          ref={displayedImgRef}
          src={mediaUrl(photos[displayed].source)}
          alt=""
          draggable={false}
          className="max-w-full max-h-full w-auto h-auto object-contain select-none"
        />
        {incoming !== null && (
          <img
            key={`i-${incoming}`}
            ref={incomingImgRef}
            src={mediaUrl(photos[incoming].source)}
            alt=""
            draggable={false}
            style={{ opacity: 0 }}
            className="absolute max-w-full max-h-full w-auto h-auto object-contain select-none"
          />
        )}
      </div>

      {/* Close — top right, respecting the page padding (like video fullscreen). */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-4 z-10 text-xs uppercase tracking-tight text-white cursor-pointer!"
      >
        Close
      </button>
    </div>
  );
}
