"use client";

import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useLoading } from "@/providers/loading.provider";

const DELAY_AFTER_LOADER = 0.9;
const DELAY_DEFAULT = 0.2;

export function Navbar() {
  const { isLoading } = useLoading();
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

      <NavbarLinks />
    </nav>
  );
}

function NavbarLinks() {
  return (
    <div className="h-fit flex items-center gap-4">
      <ConditionalLink href="/photography">Photography</ConditionalLink>
      <div className="bg-white/20 w-6 h-3 rounded-full"></div>
      <ConditionalLink href="/">Films</ConditionalLink>
    </div>
  );
}

function ConditionalLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === href) {
    return <span>{children}</span>;
  }

  return (
    <Link href={href} className="opacity-40 duration-200 hover:opacity-100">
      {children}
    </Link>
  );
}
