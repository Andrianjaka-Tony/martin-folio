"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { useSidebar } from "@/providers/sidebar.provider";
import { X } from "lucide-react";

gsap.registerPlugin(SplitText);
gsap.registerPlugin(useGSAP);

export function animateContact() {
  const text = new SplitText(".contact-text", {
    type: "lines",
  });
  gsap.set(text.lines, { opacity: 0 });
  gsap.to(text.lines, {
    opacity: 1,
    ease: "power3.out",
    duration: 0.8,
    stagger: 0.02,
    delay: 0.1,
    onComplete: () => {
      text.revert();
    },
  });
}

export function SidebarContact() {
  const scope = useRef(null);
  const { close } = useSidebar();

  useGSAP(animateContact, { scope });

  return (
    <div
      ref={scope}
      className="pb-16 h-full w-full flex flex-col justify-end gap-16 text-lg tracking-tighter leading-tight"
    >
      <X
        onClick={() => close()}
        className="ml-auto nav-item h-3.5 w-3.5 cursor-pointer!"
        strokeWidth={1}
        aria-label="Close"
      />
      <div className="mt-auto font-sans contact-text">
        Working across creative campaigns, branded content, and documentaries.
        <br />
        <br />
        I move between remote locations and digital spaces always driven by the same idea, creating
        images that connect nature, people, and visual experimentation.
        <br />
        <br />
        From concept to post-production, I follow a full circle approach, blending storytelling,
        field experience, and visual direction to craft meaningful, lasting stories.
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <p className="contact-text">Mail:</p>
          <p className="font-sans contact-text">martin.rivet@gmail.com</p>
        </div>
        <div>
          <p className="contact-text">Tel:</p>
          <p className="font-sans contact-text">+33 6 26 25 35 21</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 font-light">
        <p className="underline underline-offset-2 contact-text">Instagram</p>
        <p className="underline underline-offset-2 contact-text">Vimeo</p>
      </div>

      <div>
        <div>
          <p className="contact-text">Credit:</p>
          <p className="font-sans contact-text">
            Webdesign by Corentin Bahon / development by Aarake Studio
          </p>
        </div>
      </div>
    </div>
  );
}
