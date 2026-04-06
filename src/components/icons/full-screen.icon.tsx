import React from "react";

type Props = React.HTMLAttributes<SVGSVGElement>;
export function FullScreenIcon(props: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M9.75 3.75H0.75V9.75" stroke="white" strokeWidth="1.5" />
      <path d="M14.25 20.25H23.25V14.25" stroke="white" strokeWidth="1.5" />
      <path d="M9.75 20.25H0.75V14.25" stroke="white" strokeWidth="1.5" />
      <path d="M14.25 3.75H23.25V9.75" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
