import { LOGO_PATHS, LOGO_VIEWBOX } from "@/data/logo.data";

type Props = {
  className?: string;
};

export function MartinRivetLogo({ className }: Props) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Martin Rivet"
    >
      {LOGO_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
