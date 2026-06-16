import { mediaUrl } from "@/lib/media";
import { Project, PhotoProject, VideoProject } from "@/types/project.type";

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
function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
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
    video.src = mediaUrl(src);
    video.load();
  });
}

// Preloads posters + photos (images) and video metadata, derived from the content.
export async function preloadAssets(
  projects: Project[],
  onProgress: (loaded: number, total: number) => void,
): Promise<void> {
  const videoProjects = projects.filter((p): p is VideoProject => p.type === "video");
  const photoProjects = projects.filter((p): p is PhotoProject => p.type === "photo");

  const images = [
    ...videoProjects.map((p) => p.placeholder),
    ...photoProjects.map((p) => p.source),
  ].filter(Boolean);
  const videos = videoProjects.map((p) => p.source).filter(Boolean);

  const total = images.length + videos.length;
  let loaded = 0;
  const tick = () => onProgress(++loaded, total);

  await Promise.all([
    ...images.map((src) => loadImage(src).then(tick).catch(tick)),
    ...videos.map((src) => loadVideo(src).then(tick).catch(tick)),
  ]);
}
