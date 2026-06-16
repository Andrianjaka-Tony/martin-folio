// Content stores media as relative paths (/media/videos/…, /media/images/…).
// In production NEXT_PUBLIC_MEDIA_BASE is empty (same origin); in local dev set it
// to the live host (e.g. https://martinrivet.com) so media loads without a local copy.
const MEDIA_BASE = process.env.NEXT_PUBLIC_MEDIA_BASE ?? "";

export function mediaUrl(path: string): string {
  if (!path || /^https?:\/\//.test(path)) return path;
  return MEDIA_BASE + path;
}
