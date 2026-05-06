const IMAGE_PATHS: string[] = [
  "/images/logo.svg",
  "/images/video-placeholder/placeholder-1.png",
  "/images/video-placeholder/placeholder-2.png",
  "/images/video-placeholder/placeholder-3.png",
  "/images/video-placeholder/placeholder-4.png",
  "/images/video-placeholder/placeholder-5.png",
  "/images/video-placeholder/placeholder-6.png",
  "/images/video-placeholder/placeholder-7.png",
  "/images/video-placeholder/placeholder-8.png",
  "/images/video-placeholder/placeholder-9.png",
  "/images/video-placeholder/placeholder-10.png",
  "/images/video-placeholder/placeholder-11.png",
  "/images/video-placeholder/placeholder-12.png",
  "/images/video-placeholder/placeholder-13.png",
  "/images/video-placeholder/placeholder-14.png",
];

const VIDEO_PATHS: string[] = [
  "/videos/video-1.mp4",
  "/videos/video-2.mp4",
  "/videos/video-3.mp4",
  "/videos/video-4.mp4",
  "/videos/video-5.mp4",
  "/videos/video-6.mp4",
  "/videos/video-7.mp4",
  "/videos/video-8.mp4",
  "/videos/video-9.mp4",
];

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
    img.src = src;
  });
}

const VIDEO_TIMEOUT_MS = 15000;

function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;

    let resolved = false;

    const done = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeout);
      video.removeEventListener("timeupdate", done);
      video.pause();
      video.currentTime = 0;
      assetCache.set(src, video);
      resolve(video);
    };

    const timeout = setTimeout(done, VIDEO_TIMEOUT_MS);

    // Wait for an actual frame to be rendered before resolving
    video.addEventListener("timeupdate", done);

    video.oncanplay = () => {
      video.play().catch(done);
    };

    video.onerror = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeout);
      video.removeEventListener("timeupdate", done);
      reject(new Error(`Failed to load video: ${src}`));
    };
    video.src = src;
    video.load();
  });
}

export async function preloadAllAssets(
  onProgress: (loaded: number, total: number) => void,
): Promise<void> {
  const total = IMAGE_PATHS.length + VIDEO_PATHS.length;
  let loaded = 0;

  const tick = () => onProgress(++loaded, total);

  await Promise.all([
    ...IMAGE_PATHS.map((src) => loadImage(src).then(tick).catch(tick)),
    ...VIDEO_PATHS.map((src) => loadVideo(src).then(tick).catch(tick)),
  ]);
}
