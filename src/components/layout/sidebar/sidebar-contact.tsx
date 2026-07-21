"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import { useSidebar } from "@/providers/sidebar.provider";
import { X } from "lucide-react";

gsap.registerPlugin(SplitText);
gsap.registerPlugin(useGSAP);

// Same sliding underline as the category links (SidebarLink): the line enters
// from the left on hover and exits to the right on leave.
function AarakeLink() {
  const lineRef = useRef<HTMLSpanElement>(null);

  const enter = () => {
    gsap.killTweensOf(lineRef.current);
    gsap.set(lineRef.current, { x: "-101%" });
    gsap.to(lineRef.current, { x: 0, duration: 0.4, ease: "expo.inOut" });
  };
  const leave = () => {
    gsap.killTweensOf(lineRef.current);
    gsap.to(lineRef.current, { x: "101%", duration: 0.4, ease: "expo.inOut" });
  };

  return (
    <a
      href="https://aarake.studio"
      target="_blank"
      rel="noreferrer"
      onMouseEnter={enter}
      onMouseLeave={leave}
      className="flex gap-1"
    >
      Website by{" "}
      {/* pr-0.5: overflow-x-hidden (needed to clip the sliding underline) also
          clips the last glyph's right side bearing — a hair of padding keeps
          the "o" of Studio from being cut. */}
      <span className="relative inline-block pb-0.5 pr-0.5 overflow-x-hidden">
        Aarake Studio
        <span
          ref={lineRef}
          className="absolute bottom-0 left-0 w-full h-px bg-black"
          style={{ transform: "translateX(-101%)" }}
        />
      </span>
    </a>
  );
}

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
      gsap.to([...text.lines, ".contact-credit"], {
        opacity: 1,
        ease: "power3.out",
        duration: 0.8,
        stagger: 0.02,
        delay,
        onComplete: () => {
          text.revert();
        },
      });
      // The credit line holds the interactive AarakeLink — never split it
      // (SplitText clones the DOM and breaks React's ref/handlers on the
      // link). Fade it as a whole element instead.
      // gsap.fromTo(
      //   ".contact-credit",
      //   { opacity: 0 },
      //   { opacity: 1, ease: "power3.out", duration: 0.8, delay },
      // );
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="md:pb-16 h-full w-full flex flex-col justify-start gap-16 max-md:gap-12 max-md:-mt-1 text-lg max-md:text-sm tracking-tighter leading-tight"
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
          <p className="font-sans contact-credit opacity-0">
            <AarakeLink />
          </p>
        </div>
      </div>
    </div>
  );
}
