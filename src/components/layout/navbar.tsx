"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useLoading } from "@/providers/loading.provider";

const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

// pill: w-6 (24px), px-0.5 (2px each side), dot: w-2.5 (10px) → travel = 24 - 4 - 10 = 10px
const TOGGLE_TRAVEL_PX = 10;

type PushFn = (href: string) => void;

// Holds the startViewTransition resolve ref in Navbar (always mounted).
// useLayoutEffect fires synchronously after React commits the new DOM,
// which avoids the timeout that next-view-transitions hit with useEffect + startTransition.
function useTransitionPush(): PushFn {
  const router = useRouter();
  const pathname = usePathname();
  const resolveRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (resolveRef.current) {
      resolveRef.current();
      resolveRef.current = null;
    }
  }, [pathname]);

  return useCallback(
    (href: string) => {
      if (!("startViewTransition" in document)) {
        router.push(href);
        return;
      }
      document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            resolveRef.current = resolve;
            router.push(href);
          }),
      );
    },
    [router],
  );
}

export function Navbar() {
  const { isLoading } = useLoading();
  const loaderWasShown = useRef(isLoading);
  const push = useTransitionPush();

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
      <div className="w-44 flex flex-col">
        <img
          src="/images/logo.svg"
          alt="Martin Rivet"
          width={186}
          height={29}
          className="w-full h-auto"
        />
        <div className="mt-1 flex items-center justify-between">
          <span>Director</span>
          <span>&</span>
          <span>Photographer</span>
        </div>
      </div>

      <NavbarLinks push={push} />
    </nav>
  );
}

function NavbarLinks({ push }: { push: PushFn }) {
  return (
    <div className="h-fit flex items-center gap-4">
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
  const isFilms = pathname === "/";

  useLayoutEffect(() => {
    gsap.set(dotRef.current, { x: isFilms ? TOGGLE_TRAVEL_PX : 0 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClick = () => {
    const href = isFilms ? "/photography" : "/";
    gsap.to(dotRef.current, {
      x: isFilms ? 0 : TOGGLE_TRAVEL_PX,
      duration: 0.4,
      ease: "power3.inOut",
      onComplete: () => push(href),
    });
  };

  return (
    <button
      onClick={handleClick}
      className="w-6 h-3 rounded-full bg-white/20 cursor-pointer! flex items-center px-0.5"
    >
      <div ref={dotRef} className="w-2.5 h-2.5 rounded-full bg-white" />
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

  if (pathname === href) {
    return <span>{children}</span>;
  }

  return (
    <Link
      href={href}
      className="opacity-40 duration-200 hover:opacity-100"
      onClick={(e) => {
        if ("startViewTransition" in document) {
          e.preventDefault();
          push(href);
        }
      }}
    >
      {children}
    </Link>
  );
}
