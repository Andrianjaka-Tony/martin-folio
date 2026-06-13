const IMAGE_PATHS: string[] = [
  "/images/logo.svg",
  "/images/video-placeholder/placeholder_1.webp",
  "/images/video-placeholder/placeholder_2.webp",
  "/images/video-placeholder/placeholder_3.webp",
  "/images/video-placeholder/placeholder_4.webp",
  "/images/video-placeholder/placeholder_5.webp",
  "/images/video-placeholder/placeholder_6.webp",
  "/images/video-placeholder/placeholder_7.webp",
  "/images/video-placeholder/placeholder_8.webp",
  "/images/video-placeholder/placeholder_9.webp",
  "/images/video-placeholder/placeholder_10.webp",
  "/images/video-placeholder/placeholder_11.webp",
  "/images/video-placeholder/placeholder_12.webp",
  "/images/video-placeholder/placeholder_13.webp",
  "/images/video-placeholder/placeholder_14.webp",
  "/images/aigle_photo_1.webp",
  "/images/aigle_photo_2.webp",
  "/images/aigle_photo_3.webp",
  "/images/aigle_photo_4.webp",
  "/images/aigle_photo_5.webp",
  "/images/aigle_photo_6.webp",
  "/images/aigle_photo_7.webp",
  "/images/aigle_photo_8.webp",
  "/images/aigle_photo_9.webp",
  "/images/aigle_photo_10.webp",
  "/images/aigle_photo_11.webp",
  "/images/aigle_photo_12.webp",
  "/images/aigle_photo_13.webp",
  "/images/aigle_photo_14.webp",
  "/images/aigle_photo_15.webp",
  "/images/aigle_photo_16.webp",
  "/images/aigle_photo_17.webp",
  "/images/aigle_photo_18.webp",
  "/images/aigle_photo_19.webp",
  "/images/aigle_photo_20.webp",
  "/images/aigle_photo_21.webp",
  "/images/hoka_photo_1.webp",
  "/images/hoka_photo_2.webp",
  "/images/hoka_photo_3.webp",
  "/images/hoka_photo_4.webp",
  "/images/ineos_photo_1.webp",
  "/images/ineos_photo_2.webp",
  "/images/ineos_photo_3.webp",
  "/images/ineos_photo_4.webp",
  "/images/ineos_photo_5.webp",
  "/images/ineos_photo_6.webp",
  "/images/ineos_photo_7.webp",
  "/images/ineos_photo_8.webp",
  "/images/ineos_photo_9.webp",
  "/images/ineos_photo_10.webp",
  "/images/ineos_photo_11.webp",
  "/images/ineos_photo_12.webp",
  "/images/mongolie_photo_1.webp",
  "/images/mongolie_photo_2.webp",
  "/images/mongolie_photo_3.webp",
  "/images/mongolie_photo_4.webp",
  "/images/mongolie_photo_5.webp",
  "/images/mongolie_photo_6.webp",
  "/images/mongolie_photo_7.webp",
  "/images/mongolie_photo_8.webp",
  "/images/mongolie_photo_9.webp",
];

const VIDEO_PATHS: string[] = [
  "/videos/bolzy.mp4",
  "/videos/canyon_herolux.mp4",
  "/videos/cassandre_weleda.mp4",
  "/videos/decathlon_outdoor.mp4",
  "/videos/decathlon_outdoor_thenextstep.mp4",
  "/videos/deeperintogobi.mp4",
  "/videos/exod_airsation.mp4",
  "/videos/feroe.mp4",
  "/videos/giant_anthem.mp4",
  "/videos/gin40.mp4",
  "/videos/gorille.mp4",
  "/videos/jeep_lourylag.mp4",
  "/videos/knowledge.mp4",
  "/videos/papacraft_one_part.mp4",
  "/videos/trailer_resilience.mp4",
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
    // Only fetch metadata, and never call play() during preload. "auto" + play()
    // kept all 15 video streams open, saturating the browser's per-host connection
    // pool, so client navigations (RSC fetches) had no free socket and stalled.
    // The element is still cached so playback starts faster; media data streams on
    // demand when the video is actually played.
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

    // Metadata is enough to cache the element and release the connection.
    video.onloadedmetadata = done;

    video.onerror = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timeout);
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
