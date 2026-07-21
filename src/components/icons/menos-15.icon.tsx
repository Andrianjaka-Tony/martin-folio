import React from "react";

type Props = React.HTMLAttributes<SVGSVGElement>;
export function Menos15Icon(props: Props) {
  return (
    <svg width="15" height="16" viewBox="0 0 15 16" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      {/* "15" set in Open Sauce Sans (was drawn as digit paths). */}
      <text x="7.15" y="8.75" fill="white" fontFamily="'Open Sauce Sans', sans-serif" fontWeight={500} fontSize="5" textAnchor="middle" dominantBaseline="central">15</text>
      <path d="M2.71204 3.83157C-0.0174096 6.30573 -0.166731 10.4623 2.37852 13.1155C4.92377 15.7687 9.19976 15.9138 11.9292 13.4397C14.6587 10.9655 14.808 6.80898 12.2627 4.15577C10.815 2.64662 8.80729 1.94892 6.84274 2.08313M7.8033 0.563126L6.08219 2.15842L7.8033 3.86922" stroke="white" strokeWidth="1.12625" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
