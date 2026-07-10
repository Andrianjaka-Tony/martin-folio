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
      {/* Hairline trick: sub-1px borders get rounded away on some DPR/width
          combos (visible on iPhone Pro models). A 1px border on a double-size
          span scaled down 50% renders the same half-pixel line reliably. */}
      <span className="absolute top-0 left-0 h-2 w-3 border-t border-l border-inherit scale-50 origin-top-left" />
      <span className="absolute bottom-0 left-0 h-2 w-3 border-b border-l border-inherit scale-50 origin-bottom-left" />
      <span className="absolute top-0 right-0 h-2 w-3 border-t border-r border-inherit scale-50 origin-top-right" />
      <span className="absolute bottom-0 right-0 h-2 w-3 border-b border-r border-inherit scale-50 origin-bottom-right" />
    </p>
  );
}
