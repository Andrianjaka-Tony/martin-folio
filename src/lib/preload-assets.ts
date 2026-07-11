import { mediaUrl, videoVariant } from "@/lib/media";
import { PhotoProject, VideoProject } from "@/types/project.type";

// Cache keyed by the raw (/media/…) path; the actual fetch goes through mediaUrl().
const assetCache = new Map<string, HTMLImageElement | HTMLVideoElement>();

export function getAsset(path: string) {
  return assetCache.get(path) ?? null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      assetCache.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = mediaUrl(src);
  });
}

const VIDEO_TIMEOUT_MS = 15000;

// Metadata only — never play() during preload, so connections aren't held open
// (that previously saturated the pool and blocked client navigation).
function loadVideo(src: string, eager = false): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    // eager: keep buffering frames in the background after metadata resolves,
    // so the first video can start the instant the loading screen leaves.
    video.preload = eager ? "auto" : "metadata";
    video.muted = true;
    video.playsInline = true;

    let resolved = false;
    const done = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeout);
      assetCache.set(src, video);
      resolve(video);
    };

    const timeout = setTimeout(done, VIDEO_TIMEOUT_MS);
    video.onloadedmetadata = done;
    video.onerror = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeout);
      reject(new Error(`Failed to load video: ${src}`));
    };
    video.src = mediaUrl(videoVariant(src));
    video.load();
  });
}

// Preloads posters + photos (images) and video metadata, derived from the content.
export async function preloadAssets(
  videoProjects: VideoProject[],
  photoProjects: PhotoProject[],
  onProgress: (loaded: number, total: number) => void,
): Promise<void> {
  const images = [
    ...videoProjects.map((p) => p.placeholder),
    ...photoProjects.flatMap((p) => p.photos.map((ph) => ph.source)),
  ].filter(Boolean);
  // Touch devices: preload only the FIRST video, but eagerly (preload=auto) —
  // it buffers frames during the loading screen so playback starts the moment
  // the site appears. The other 15 stay untouched: their fetches would eat
  // iOS Safari's media budget and compete for the mobile link's bandwidth.
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const allVideos = videoProjects.map((p) => p.source).filter(Boolean);
  const videos = isTouch ? allVideos.slice(0, 1) : allVideos;

  const total = images.length + videos.length;
  let loaded = 0;
  const tick = () => onProgress(++loaded, total);

  await Promise.all([
    ...images.map((src) => loadImage(src).then(tick).catch(tick)),
    ...videos.map((src) => loadVideo(src, isTouch).then(tick).catch(tick)),
  ]);
}
