"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useLoading } from "@/providers/loading.provider";
import { usePageTransition } from "@/lib/page-transition";
import { mediaUrl } from "@/lib/media";

const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

type PushFn = (href: string) => void;

// The admin stores the logo as logo.svg OR logo.png (one canonical file at a
// time). onError alone is unreliable on a static export (the SVG's 404 can
// fire before React hydrates and attaches the handler), so we also probe the
// PNG with a HEAD request — if it exists, it IS the canonical logo. nginx
// serves both logo paths with CORS enabled, so the probe also works in dev.
function LogoImage() {
  const [src, setSrc] = useState(() => mediaUrl("/media/images/logo.svg"));

  useEffect(() => {
    fetch(mediaUrl("/media/images/logo.png"), { method: "HEAD" })
      .then((res) => {
        if (res.ok) setSrc(mediaUrl("/media/images/logo.png"));
      })
      .catch(() => {});
  }, []);

  return <img src={src} alt="Martin Rivet" width={186} height={29} className="w-full h-auto" />;
}

export function Navbar() {
  const { isLoading } = useLoading();
  const { push } = usePageTransition();
  const pathname = usePathname();
  const loaderWasShown = useRef(isLoading);

  useEffect(() => {
    if (isLoading) return;
    const delay = loaderWasShown.current ? DELAY_AFTER_LOADER : DELAY_DEFAULT;
    gsap.fromTo(
      "#navbar",
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.inOut", delay },
    );
  }, [isLoading]);

  return (
    <nav
      id="navbar"
      style={{ opacity: 0 }}
      className="fixed z-10 top-0 left-0 py-3 px-4 w-screen flex justify-between text-xs tracking-tight uppercase"
    >
      <Link
        id="navbar-logo"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          if (pathname !== "/") push("/");
        }}
        className="w-44 flex flex-col max-md:w-36 cursor-pointer!"
      >
        <LogoImage />
        <div className="mt-0 flex items-center justify-between max-md:text-[10px]">
          <span>Director</span>
          <span>&</span>
          <span>Photographer</span>
        </div>
      </Link>

      <NavLinks className="max-md:hidden" />
    </nav>
  );
}

// Self-contained so it can be rendered both in the top navbar (desktop/tablet)
// and inside the bottom-nav on mobile.
export function NavLinks({ className = "" }: { className?: string }) {
  const { push } = usePageTransition();
  return (
    <div className={`h-fit flex items-center gap-4 ${className}`}>
      <ConditionalLink href="/photography" push={push}>
        Photography
      </ConditionalLink>
      <NavbarToggle push={push} />
      <ConditionalLink href="/" push={push}>
        Films
      </ConditionalLink>
    </div>
  );
}

function NavbarToggle({ push }: { push: PushFn }) {
  const pathname = usePathname();
  const dotRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const isFirst = useRef(true);
  const isFilms = pathname === "/";

  // The dot always mirrors the current route, so it stays correct whatever
  // triggered the change (toggle click, text links, browser back/forward).
  // Travel is measured from the actual pill/dot sizes so the toggle can be
  // larger on mobile without hardcoding per-breakpoint offsets.
  useLayoutEffect(() => {
    const travel = () => {
      const btn = btnRef.current;
      const dot = dotRef.current;
      if (!btn || !dot) return 0;
      const cs = getComputedStyle(btn);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      return Math.max(0, btn.clientWidth - padX - dot.offsetWidth);
    };
    const place = (animate: boolean) => {
      const x = isFilms ? travel() : 0;
      if (animate) gsap.to(dotRef.current, { x, duration: 0.4, ease: "power3.inOut" });
      else gsap.set(dotRef.current, { x });
    };
    place(!isFirst.current);
    isFirst.current = false;
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isFilms]);

  return (
    <button
      ref={btnRef}
      onClick={() => push(isFilms ? "/photography" : "/")}
      className="w-6 h-3 max-md:w-8 max-md:h-4 rounded-full bg-white/20 cursor-pointer! flex items-center px-0.5 -translate-y-px"
    >
      <div ref={dotRef} className="w-2.5 h-2.5 max-md:w-3 max-md:h-3 rounded-full bg-white" />
    </button>
  );
}

function ConditionalLink({
  href,
  children,
  push,
}: {
  href: string;
  children: React.ReactNode;
  push: PushFn;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;

  // Always the same element type so the active/inactive swap animates its opacity
  // instead of remounting (which made the change abrupt).
  return (
    <Link
      href={href}
      aria-disabled={isActive}
      className={`transition-opacity duration-300 ${
        isActive ? "opacity-100" : "opacity-40 hover:opacity-100"
      }`}
      onClick={(e) => {
        e.preventDefault();
        if (!isActive) push(href);
      }}
    >
      {children}
    </Link>
  );
}
