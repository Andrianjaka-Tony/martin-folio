import React from "react";

type Props = React.HTMLAttributes<SVGSVGElement>;
export function Plus15Icon(props: Props) {
  return (
    <svg width="15" height="16" viewBox="0 0 15 16" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* "15" set in Open Sauce Sans (was drawn as digit paths). */}
      <text x="7.15" y="8.75" fill="white" fontFamily="'Open Sauce Sans', sans-serif" fontWeight={500} fontSize="5" textAnchor="middle" dominantBaseline="central">15</text>
      <path d="M11.9292 3.83157C14.6586 6.30573 14.808 10.4623 12.2627 13.1155C9.71746 15.7687 5.44147 15.9138 2.71202 13.4397C-0.0174247 10.9655 -0.166745 6.80898 2.37851 4.15577C3.82625 2.64662 5.83395 1.94892 7.7985 2.08313M6.83793 0.563126L8.55905 2.15842L6.83793 3.86922" stroke="white" strokeWidth="1.12625" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
