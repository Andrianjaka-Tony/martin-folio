import React, { ReactNode } from "react";

type Props = {
  children?: ReactNode;
  className?: string;
};
export function DelimitedText({ children, className }: Props) {
  return (
    <p className={`relative w-fit ${className}`}>
      {children}
      <span className="absolute -top-0.5 -left-1.75 border-t-[0.5px] border-inherit border-l-[0.5px] h-1 w-1.5" />
      <span className="absolute -bottom-0.5 -left-1.75 border-b-[0.5px] border-inherit border-l-[0.5px] h-1 w-1.5" />
      <span className="absolute -top-0.5 -right-1.75 border-t-[0.5px] border-inherit border-r-[0.5px] h-1 w-1.5" />
      <span className="absolute -bottom-0.5 -right-1.75 border-b-[0.5px] border-inherit border-r-[0.5px] h-1 w-1.5" />
    </p>
  );
}
