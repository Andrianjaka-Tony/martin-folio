"use client";

import { DelimitedText } from "@/components/shared/delimited-text";
import { SmoothZone } from "@/components/shared/smooth-zone";
import { PROJECTS } from "@/data/projects.data";
import { useSidebar } from "@/providers/sidebar.provider";
import { VideoProject } from "@/types/projec.type";
import gsap from "gsap";
import { X } from "lucide-react";
import Link from "next/link";
import { ReactNode, useRef } from "react";

export function animateInSidebar() {
  gsap.to("#all-projects-modal", {
    clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
    ease: "power4.inOut",
    duration: 1,
  });
  gsap.to("#all-projects-modal .nav-item", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    stagger: 0.05,
    delay: 0.3,
  });
  gsap.to("#all-projects-modal .project-card", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    stagger: 0.1,
    delay: 0.3,
  });
  gsap.to("#all-projects-modal .modal-footer", {
    opacity: 1,
    ease: "power3.inOut",
    duration: 0.8,
    delay: 0.7,
  });
}

export function animateOutSidebar(onComplete?: () => void) {
  gsap.to(
    "#all-projects-modal .nav-item, #all-projects-modal .project-card, #all-projects-modal .modal-footer",
    {
      opacity: 0,
      duration: 0.3,
    },
  );
  gsap.to("#all-projects-modal", {
    clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
    ease: "power3.inOut",
    duration: 0.8,
    onComplete,
  });
}

export function Sidebar() {
  const ref = useRef(null);

  return (
    <aside ref={ref}>
      <div
        id="all-projects-modal"
        className="bg-white text-black fixed z-20 top-0 right-0 h-screen w-xl text-xs uppercase tracking-tight leading-none"
        style={{ clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" }}
      >
        <SmoothZone className="py-2.5 px-4 pb-25 h-full w-full overflow-y-scroll">
          <SidebarItems />
          <ProjectsGrid />
        </SmoothZone>
        <SidebarFooter />
      </div>
    </aside>
  );
}

type SidebarLinkProps = {
  children: ReactNode;
};
function SidebarLink({ children }: SidebarLinkProps) {
  return (
    <Link href="#" className="relative pb-px">
      {children}
      <div className="absolute bottom-0 left-0 w-full h-px bg-black" />
    </Link>
  );
}

function SidebarItems() {
  const { close } = useSidebar();

  return (
    <div className="w-full flex items-center justify-between">
      <div className="flex gap-6">
        <div className="nav-item" style={{ opacity: 0 }}>
          <SidebarLink>All</SidebarLink>
        </div>
        <div className="nav-item" style={{ opacity: 0 }}>
          <Link href="#" className="opacity-50">
            Documentary
          </Link>
        </div>
        <div className="nav-item" style={{ opacity: 0 }}>
          <Link href="#" className="opacity-50">
            Sport
          </Link>
        </div>
        <div className="nav-item" style={{ opacity: 0 }}>
          <Link href="#" className="opacity-50">
            Lifestyle
          </Link>
        </div>
        <div className="nav-item" style={{ opacity: 0 }}>
          <Link href="#" className="opacity-50">
            Auto
          </Link>
        </div>
        <div className="nav-item" style={{ opacity: 0 }}>
          <Link href="#" className="opacity-50">
            Tech
          </Link>
        </div>
      </div>
      <Link
        href="#"
        onClick={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <X className="nav-item h-4 w-4 cursor-pointer!" style={{ opacity: 0 }} strokeWidth={1} />
      </Link>
    </div>
  );
}

function ProjectsGrid() {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3 text-white">
      {PROJECTS.map((video) => (
        <ProjectCard key={video.id} video={video as VideoProject} />
      ))}
    </div>
  );
}

type ProjectCardProps = {
  video: VideoProject;
};
function ProjectCard({ video }: ProjectCardProps) {
  return (
    <div className="project-card relative w-full" style={{ aspectRatio: 232 / 220, opacity: 0 }}>
      <img
        src={video.placeholder}
        alt={video.title}
        className="w-full object-cover"
        style={{ aspectRatio: 232 / 220 }}
      />

      <div className="absolute top-0 left-0 h-full w-full bg-linear-to-t from-black to-transparent flex items-end">
        <p className="p-2">{video.title}</p>
      </div>
    </div>
  );
}

function SidebarFooter() {
  return (
    <div
      className="modal-footer bg-white fixed z-20 bottom-0 right-0 py-2.5 px-4 w-xl grid grid-cols-3 gap-2"
      style={{ opacity: 0 }}
    >
      <div className="h-20 bg-black col-span-2 flex items-center justify-center">
        <DelimitedText className="border-white">
          <span className="text-white leading-none">All projects</span>
        </DelimitedText>
      </div>
      <div className="bg-white h-20 border flex items-center justify-center">
        <DelimitedText>Contact</DelimitedText>
      </div>
    </div>
  );
}
