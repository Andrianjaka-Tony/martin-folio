import React, { ReactNode } from "react";

type Props = {
  children?: ReactNode;
  className?: string;
};
// The corner brackets live inside the element's box (via padding) so the
// component never overflows tight/overflow-hidden containers on mobile.
export function DelimitedText({ children, className }: Props) {
  return (
    <p className={`relative w-fit max-w-full px-1.75 py-0.5 ${className}`}>
      {children}
      <span className="absolute top-0 left-0 border-t-[0.5px] border-inherit border-l-[0.5px] h-1 w-1.5" />
      <span className="absolute bottom-0 left-0 border-b-[0.5px] border-inherit border-l-[0.5px] h-1 w-1.5" />
      <span className="absolute top-0 right-0 border-t-[0.5px] border-inherit border-r-[0.5px] h-1 w-1.5" />
      <span className="absolute bottom-0 right-0 border-b-[0.5px] border-inherit border-r-[0.5px] h-1 w-1.5" />
    </p>
  );
}
