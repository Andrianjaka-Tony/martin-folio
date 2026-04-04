export function BottomNav() {
  return (
    <nav className="fixed z-10 bottom-3 right-4 w-fit h-20 flex gap-1 items-center text-xs tracking-tight uppercase">
      <div className="bg-white/20 p-2 h-full flex items-center rounded-sm backdrop-blur-md">
        <img
          className="h-full w-fit object-cover aspect-[1.5] rounded-xs"
          src="/images/video-placeholder/placeholder-3.png"
        />
        <div className="px-10">Jeep X Loury Lag</div>
      </div>

      <div className="bg-white/20 px-4 h-full flex items-center rounded-sm backdrop-blur-md">
        All projects
      </div>
      <div className="bg-white/20 px-4 h-full flex items-center rounded-sm backdrop-blur-md">
        Contact
      </div>
    </nav>
  );
}
