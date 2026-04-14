import Link from "next/link";

export function Navbar() {
  return (
    <nav
      id="navbar"
      className="fixed z-10 top-0 left-0 py-3 px-4 w-screen flex justify-between text-xs tracking-tight uppercase"
    >
      <div className="w-44 flex flex-col">
        <img src="/images/logo.svg" alt="Martin Rivet" className="w-full object-cover" />
        <div className="mt-1 flex items-center justify-between">
          <span>Director</span>
          <span>&</span>
          <span>Photographer</span>
        </div>
      </div>

      <div className="h-fit flex items-center gap-4">
        <Link href="#" className="opacity-40">
          Photography
        </Link>
        <div className="bg-white/20 w-6 h-3 rounded-full"></div>
        <Link href="#">Films</Link>
      </div>
    </nav>
  );
}
