"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { useSidebar } from "@/providers/sidebar.provider";
import { X } from "lucide-react";

gsap.registerPlugin(SplitText);
gsap.registerPlugin(useGSAP);

export function SidebarContact({ resetCategory }: { resetCategory: () => void }) {
  const scope = useRef(null);
  const { close, openedFreshRef } = useSidebar();

  useGSAP(
    () => {
      // Fresh open reveals the modal over ~1s; delay the text so its stagger
      // plays once revealed (otherwise it's masked). Footer switch = near-immediate.
      const delay = openedFreshRef.current ? 0.6 : 0.15;
      const text = new SplitText(".contact-text", { type: "lines" });
      gsap.set(text.lines, { opacity: 0 });
      gsap.to(text.lines, {
        opacity: 1,
        ease: "power3.out",
        duration: 0.8,
        stagger: 0.02,
        delay,
        onComplete: () => {
          text.revert();
        },
      });
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="md:pb-16 h-full w-full flex flex-col justify-start gap-16 text-lg max-md:text-sm tracking-tighter leading-tight"
    >
      <X
        onClick={() => close(resetCategory)}
        className="ml-auto nav-item h-3.5 w-3.5 cursor-pointer!"
        strokeWidth={1}
        aria-label="Close"
      />
      <div className="font-sans contact-text">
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
        <p className="underline underline-offset-2 contact-text">
          <a href="https://www.instagram.com/m.rivet" target="_blank" rel="noreferrer">
            Instagram
          </a>
        </p>
        <p className="underline underline-offset-2 contact-text">
          <a href="https://vimeo.com/user145212703" target="_blank" rel="noreferrer">
            Vimeo
          </a>
        </p>
      </div>

      <div>
        <div>
          <p className="contact-text">Credit:</p>
          <p className="font-sans contact-text">
            <a href="https://aarake.studio" target="_blank">
              Website by <span className="hover:underline underline-offset-2">Aarake Studio</span>
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
