// Content stores media as relative paths (/media/videos/…, /media/images/…).
// In production NEXT_PUBLIC_MEDIA_BASE is empty (same origin); in local dev set it
// to the live host (e.g. https://martinrivet.com) so media loads without a local copy.
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE ?? "";

export function mediaUrl(path: string): string {
  if (!path || /^https?:\/\//.test(path)) return path;
  return MEDIA_BASE + path;
}

// Touch devices get the lighter 720p variant (<name>.mobile.mp4, generated on
// the VPS alongside the 1080p file) so background videos start ~3x faster on
// mobile links. Falls back to the original path on the server if missing.
export function videoVariant(path: string): string {
  if (typeof window === "undefined") return path;
  if (!window.matchMedia("(pointer: coarse)").matches) return path;
  return path.replace(/\.mp4$/, ".mobile.mp4");
}
