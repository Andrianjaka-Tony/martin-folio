"use client";

import { View } from "@/components/layout/sidebar/sidebar.type";
import { DelimitedText } from "@/components/shared/delimited-text";
import gsap from "gsap";
import { useEffect } from "react";

type Props = {
  view: View;
  setView: (view: View) => void;
};

export function SidebarFooter({ view, setView }: Props) {
  const updateView = (view: View) => {
    gsap.to("#sidebar-content", {
      opacity: 0,
      duration: 0.2,
      onComplete: () => {
        setView(view);
        gsap.to("#sidebar-content", { opacity: 1, duration: 0.2, delay: 0.1 });
      },
    });
  };

  useEffect(() => {
    if (view === "projects") {
      gsap.to("#all-projects-modal .nav-item", {
        opacity: 1,
        ease: "power3.inOut",
        duration: 0.8,
        stagger: 0.05,
      });
      gsap.to("#all-projects-modal .project-card", {
        opacity: 1,
        ease: "power3.inOut",
        duration: 0.8,
        stagger: 0.1,
        delay: 0.3,
      });
    }
  }, [view]);

  return (
    <div
      className="modal-footer bg-white fixed z-20 bottom-0 right-0 py-2.5 px-4 w-xl grid grid-cols-3 gap-2"
      style={{ opacity: 0 }}
    >
      <FooterButton
        active={view === "projects"}
        onClick={() => updateView("projects")}
        className="col-span-2"
      >
        All projects
      </FooterButton>
      <FooterButton active={view === "contact"} onClick={() => updateView("contact")}>
        Contact
      </FooterButton>
    </div>
  );
}

function FooterButton({
  active,
  onClick,
  children,
  className = "",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`group h-20 flex items-center justify-center border border-black cursor-pointer text-xs uppercase tracking-tight leading-none transition-colors duration-200 ${
        active ? "bg-black text-white" : "bg-white text-black hover:bg-black hover:text-white"
      } ${className}`}
    >
      <DelimitedText
        className={`transition-colors duration-200 ${
          active ? "border-white" : "border-black group-hover:border-white"
        }`}
      >
        <span className="leading-none">{children}</span>
      </DelimitedText>
    </button>
  );
}
