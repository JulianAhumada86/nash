import { FADE_DURATION_MS, POLL_INTERVAL_MS, SCENES } from "./local_config.js";

const CANAL = window.CANAL_ACTIVO || "canal1";
const ENDPOINT = `/api/estado/${CANAL}`;

const videoA = document.getElementById("scene-video-a");
const videoB = document.getElementById("scene-video-b");
const imageEl = document.getElementById("scene-image");
const fadeEl = document.getElementById("fade-overlay");
const statusText = document.getElementById("status-text");
const btnUnmute = document.getElementById("btn-unmute");
const btnGoLive = document.getElementById("btn-go-live");

document.documentElement.style.setProperty("--fade-ms", `${FADE_DURATION_MS}ms`);

let activeVideo = videoA;
let standbyVideo = videoB;

let currentSceneIndex = -1;
let lastTs = null;
let isTransitioning = false;
let pendingAction = null;
let isMuted = true;
let sequenceStepIndex = 0;
let photoVideoPhase = "idle";

videoA.muted = isMuted;
videoB.muted = isMuted;

function preloadImageDecoded(src) {
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = resolve;
    img.src = src;
  });
}

function preloadAsset(src, type) {
  if (!src) return;
  if (type === "image") {
    preloadImageDecoded(src);
  } else {
    const probe = document.createElement("video");
    probe.preload = "auto";
    probe.src = src;
    probe.load();
  }
}

function preloadNextScene(index) {
  const next = SCENES[index + 1];
  if (!next) return;
  if (next.type === "sequence" && Array.isArray(next.items)) {
    preloadAsset(next.items[0], "video");
  } else if (next.type === "photo_video_photo") {
    preloadAsset(next.startImage, "image");
    preloadAsset(next.videoSrc, "video");
    preloadAsset(next.endImage, "image");
  } else if (next.type === "photo_video_loop") {
    preloadAsset(next.startImage, "image");
    preloadAsset(next.videoSrc, "video");
    preloadAsset(next.endLoopVideo, "video");
  } else if (next.src) {
    preloadAsset(next.src, next.type);
  }
}

function waitTransitionEnd(el, fallbackMs) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.removeEventListener("transitionend", onEnd);
      clearTimeout(timer);
      resolve();
    };
    const onEnd = (e) => {
      if (e.target === el) finish();
    };
    const timer = setTimeout(finish, fallbackMs + 80);
    el.addEventListener("transitionend", onEnd);
  });
}

function waitVideoFrameReady(vid, timeoutMs = 1500) {
  return new Promise((resolve) => {
    if (vid.readyState >= 2) {
      resolve();
      return;
    }
    let resolved = false;
    const done = () => {
      if (resolved) return;
      resolved = true;
      vid.removeEventListener("canplay", done);
      vid.removeEventListener("loadeddata", done);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, timeoutMs);
    vid.addEventListener("canplay", done, { once: true });
    vid.addEventListener("loadeddata", done, { once: true });
  });
}

function swapVideos() {
  const prev = activeVideo;
  activeVideo = standbyVideo;
  standbyVideo = prev;
}

async function prepareVideoOnStandby(src, shouldLoop) {
  standbyVideo.pause();
  standbyVideo.loop = Boolean(shouldLoop);
  standbyVideo.muted = isMuted;

  if (standbyVideo.getAttribute("data-src") !== src) {
    standbyVideo.src = src;
    standbyVideo.setAttribute("data-src", src);
    standbyVideo.load();
  }

  try {
    standbyVideo.currentTime = 0;
  } catch (_) {}

  await waitVideoFrameReady(standbyVideo);
}

function showStandbyVideo() {
  const oldVideo = activeVideo;
  swapVideos();

  oldVideo.pause();
  oldVideo.classList.remove("active");
  imageEl.classList.remove("active");
  activeVideo.classList.add("active");
}

function showImage(src) {
  videoA.pause();
  videoB.pause();
  videoA.classList.remove("active");
  videoB.classList.remove("active");
  if (imageEl.getAttribute("data-src") !== src) {
    imageEl.src = src;
    imageEl.setAttribute("data-src", src);
  }
  imageEl.classList.add("active");
}

function hideAllMedia() {
  videoA.pause();
  videoB.pause();
  videoA.classList.remove("active");
  videoB.classList.remove("active");
  imageEl.classList.remove("active");
}

async function applySceneMedia(scene) {
  sequenceStepIndex = 0;
  photoVideoPhase = "idle";

  if (!scene || !scene.type) {
    hideAllMedia();
    return;
  }

  if (scene.type === "photo_video_loop") {
    photoVideoPhase = "start";
    if (scene.startImage) {
      await preloadImageDecoded(scene.startImage);
      showImage(scene.startImage);
    } else {
      hideAllMedia();
    }
    if (scene.videoSrc) {
      await prepareVideoOnStandby(scene.videoSrc, false);
    }
    if (scene.endLoopVideo) {
      preloadAsset(scene.endLoopVideo, "video");
    }
    return;
  }

  if (scene.type === "photo_video_photo") {
    photoVideoPhase = "start";
    if (scene.startImage) {
      await preloadImageDecoded(scene.startImage);
      showImage(scene.startImage);
    } else {
      hideAllMedia();
    }
    if (scene.videoSrc) {
      await prepareVideoOnStandby(scene.videoSrc, false);
    }
    if (scene.endImage) {
      preloadImageDecoded(scene.endImage);
    }
    return;
  }

  if (scene.type === "image" && scene.src) {
    await preloadImageDecoded(scene.src);
    showImage(scene.src);
    return;
  }

  if (scene.type === "sequence" && Array.isArray(scene.items) && scene.items.length > 0) {
    imageEl.classList.remove("active");
    await prepareVideoOnStandby(scene.items[0], false);
    showStandbyVideo();
    return;
  }

  if (scene.type === "video" && scene.src) {
    imageEl.classList.remove("active");
    await prepareVideoOnStandby(scene.src, scene.loop);
    showStandbyVideo();
  }
}

async function startActiveVideo() {
  const scene = SCENES[currentSceneIndex];
  if (!scene) return;
  const isVideoScene =
    scene.type === "video" ||
    scene.type === "sequence" ||
    (scene.type === "photo_video_photo" && photoVideoPhase === "playing") ||
    (scene.type === "photo_video_loop" && (photoVideoPhase === "playing" || photoVideoPhase === "loop"));

  if (!isVideoScene) return;

  activeVideo.muted = isMuted;
  try {
    await activeVideo.play();
  } catch (_) {
    isMuted = true;
    videoA.muted = true;
    videoB.muted = true;
    btnUnmute.textContent = "Activar sonido";
    await activeVideo.play().catch(() => {});
  }
}

async function triggerPhotoVideoAnimation() {
  const scene = SCENES[currentSceneIndex];
  if (!scene) return;

  if ((scene.type === "photo_video_photo" || scene.type === "photo_video_loop") && scene.videoSrc) {
    isTransitioning = true;
    photoVideoPhase = "playing";
    statusText.textContent = `[${CANAL}] ${scene.label} · Animación`;

    try {
      await prepareVideoOnStandby(scene.videoSrc, false);
      showStandbyVideo();
      await startActiveVideo();
    } finally {
      isTransitioning = false;
      flushPendingAction();
    }
  }
}

async function finishPhotoVideoToEndImage() {
  const scene = SCENES[currentSceneIndex];
  if (!scene || scene.type !== "photo_video_photo") return;

  isTransitioning = true;
  photoVideoPhase = "end";

  try {
    if (scene.endImage) {
      await preloadImageDecoded(scene.endImage);
      showImage(scene.endImage);
    } else {
      hideAllMedia();
    }
  } finally {
    isTransitioning = false;
    flushPendingAction();
  }
}

function flushPendingAction() {
  if (!pendingAction) return;
  const next = pendingAction;
  pendingAction = null;
  if (next.type === "scene") {
    transitionToScene(next.index);
  } else if (next.type === "trigger") {
    triggerPhotoVideoAnimation();
  }
}

async function transitionToScene(index) {
  if (index < 0 || index >= SCENES.length) return;

  if (isTransitioning) {
    pendingAction = { type: "scene", index };
    return;
  }

  isTransitioning = true;
  const scene = SCENES[index];
  currentSceneIndex = index;
  statusText.textContent = `[${CANAL}] Escena: ${scene.label}`;

  try {
    fadeEl.classList.add("is-black");
    await waitTransitionEnd(fadeEl, FADE_DURATION_MS);

    await applySceneMedia(scene);
    preloadNextScene(index);

    fadeEl.classList.remove("is-black");
    await waitTransitionEnd(fadeEl, FADE_DURATION_MS);

    await startActiveVideo();
  } finally {
    isTransitioning = false;
    flushPendingAction();
  }
}

async function handleVideoEnded(sourceVideoEl) {
  if (sourceVideoEl !== activeVideo) return;

  const scene = SCENES[currentSceneIndex];
  if (!scene) return;

  if (scene.type === "photo_video_loop") {
    if (photoVideoPhase === "playing" && scene.endLoopVideo) {
      isTransitioning = true;
      photoVideoPhase = "loop";
      statusText.textContent = `[${CANAL}] ${scene.label} · Bucle`;

      try {
        await prepareVideoOnStandby(scene.endLoopVideo, true);
        showStandbyVideo();
        await startActiveVideo();
      } finally {
        isTransitioning = false;
        flushPendingAction();
      }
    }
    return;
  }

  if (scene.type === "photo_video_photo") {
    if (photoVideoPhase === "playing") {
      await finishPhotoVideoToEndImage();
    }
    return;
  }

  if (scene.type === "sequence" && Array.isArray(scene.items) && scene.items.length > 0) {
    const nextStep = sequenceStepIndex + 1;
    if (nextStep < scene.items.length) {
      sequenceStepIndex = nextStep;
      await prepareVideoOnStandby(scene.items[sequenceStepIndex], false);
      showStandbyVideo();
      await startActiveVideo();
    } else if (scene.loop) {
      sequenceStepIndex = 0;
      await prepareVideoOnStandby(scene.items[0], false);
      showStandbyVideo();
      await startActiveVideo();
    } else if (scene.freezeAtEnd) {
      activeVideo.pause();
      if (Number.isFinite(activeVideo.duration) && activeVideo.duration > 0.05) {
        activeVideo.currentTime = Math.max(0, activeVideo.duration - 0.03);
      }
    }
    return;
  }

  if (scene.type === "video" && !scene.loop && scene.freezeAtEnd) {
    activeVideo.pause();
    if (Number.isFinite(activeVideo.duration) && activeVideo.duration > 0.05) {
      activeVideo.currentTime = Math.max(0, activeVideo.duration - 0.03);
    }
  }
}

videoA.addEventListener("ended", () => handleVideoEnded(videoA));
videoB.addEventListener("ended", () => handleVideoEnded(videoB));

btnUnmute.addEventListener("click", () => {
  isMuted = !isMuted;
  videoA.muted = isMuted;
  videoB.muted = isMuted;
  btnUnmute.textContent = isMuted ? "Activar sonido" : "Sonido activo";
});

btnGoLive.addEventListener("click", async () => {
  document.body.classList.add("live-mode");
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
  } catch (_) {}
  if (currentSceneIndex >= 0) {
    const scene = SCENES[currentSceneIndex];
    const isVideoScene =
      scene &&
      (scene.type === "video" ||
        scene.type === "sequence" ||
        (scene.type === "photo_video_photo" && photoVideoPhase === "playing") ||
        (scene.type === "photo_video_loop" && (photoVideoPhase === "playing" || photoVideoPhase === "loop")));
    if (isVideoScene) {
      activeVideo.muted = isMuted;
      activeVideo.play().catch(() => {});
    }
  }
});

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    document.body.classList.remove("live-mode");
  }
});

async function pollState() {
  try {
    const res = await fetch(ENDPOINT, { cache: "no-store" });
    if (!res.ok) throw new Error();
    const data = await res.json();
    if (typeof data.sceneIndex !== "number") return;

    const incomingTs = typeof data.ts === "number" ? data.ts : 0;
    if (incomingTs === lastTs) return;
    lastTs = incomingTs;

    if (data.action === "trigger") {
      if (data.sceneIndex !== currentSceneIndex) {
        transitionToScene(data.sceneIndex);
        return;
      }
      if (isTransitioning) {
        pendingAction = { type: "trigger" };
      } else {
        triggerPhotoVideoAnimation();
      }
      return;
    }

    transitionToScene(data.sceneIndex);
  } catch (_) {
    statusText.textContent = `[${CANAL}] Sin conexión con server.py`;
  }
}

pollState();
setInterval(pollState, POLL_INTERVAL_MS);