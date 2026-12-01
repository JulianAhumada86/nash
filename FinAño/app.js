import { FIREBASE_CONFIG, CHANNEL_PATH, FADE_DURATION_MS, SCENES } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const videoA = document.getElementById("scene-video-a");
const videoB = document.getElementById("scene-video-b");
const imageEl = document.getElementById("scene-image");
const fadeEl = document.getElementById("fade-overlay");
const statusText = document.getElementById("status-text");
const cacheText = document.getElementById("cache-text");
const btnUnmute = document.getElementById("btn-unmute");
const btnGoLive = document.getElementById("btn-go-live");

document.documentElement.style.setProperty("--fade-ms", `${FADE_DURATION_MS}ms`);

let activeVideo = videoA;
let standbyVideo = videoB;

let currentSceneIndex = -1;
let lastTs = null;
let isTransitioning = false;
let pendingSceneIndex = null;
let isMuted = true;
let sequenceStepIndex = 0;

videoA.muted = isMuted;
videoB.muted = isMuted;

function getAllSceneUrls() {
  const urls = [];
  for (const scene of SCENES) {
    if (scene.type === "sequence" && Array.isArray(scene.items)) {
      urls.push(...scene.items);
    } else if (scene.src) {
      urls.push(scene.src);
    }
  }
  return [...new Set(urls)];
}

async function initCache() {
  if (!("serviceWorker" in navigator)) {
    cacheText.textContent = "Service Worker no soportado en este navegador.";
    return;
  }
  try {
    const reg = await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    const urls = getAllSceneUrls();
    if (reg.active) {
      reg.active.postMessage({ type: "PRECACHE_ASSETS", urls });
    }
    updateCacheCounter();
  } catch (_) {
    cacheText.textContent = "No se pudo iniciar el Service Worker.";
  }
}

async function updateCacheCounter() {
  if (!("caches" in window)) return;
  const cache = await caches.open("acto-pantalla-v1");
  const urls = getAllSceneUrls();
  let cachedCount = 0;
  for (const url of urls) {
    const match = await cache.match(url);
    if (match) cachedCount++;
  }
  cacheText.textContent = `Caché local: ${cachedCount} / ${urls.length} archivos guardados`;
}

function preloadNextScene(index) {
  const next = SCENES[index + 1];
  if (!next) return;
  const targetSrc = next.type === "sequence" && Array.isArray(next.items) ? next.items[0] : next.src;
  if (!targetSrc) return;

  if (next.type === "image") {
    const img = new Image();
    img.src = targetSrc;
  } else {
    const probe = document.createElement("video");
    probe.preload = "auto";
    probe.src = targetSrc;
    probe.load();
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

// Espera a que el video tenga al menos el primer frame decodificado para no mostrar negro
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

// Prepara el video en standbyVideo sin mostrarlo hasta que esté listo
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

function hideAllMedia() {
  videoA.pause();
  videoB.pause();
  videoA.classList.remove("active");
  videoB.classList.remove("active");
  imageEl.classList.remove("active");
}

async function applySceneMedia(scene) {
  sequenceStepIndex = 0;

  if (!scene || !scene.type) {
    hideAllMedia();
    return;
  }

  if (scene.type === "image" && scene.src) {
    videoA.pause();
    videoB.pause();
    videoA.classList.remove("active");
    videoB.classList.remove("active");
    imageEl.src = scene.src;
    imageEl.classList.add("active");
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
  if (!scene || (scene.type !== "video" && scene.type !== "sequence")) return;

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

async function transitionToScene(index) {
  if (index < 0 || index >= SCENES.length) return;

  if (isTransitioning) {
    pendingSceneIndex = index;
    return;
  }

  isTransitioning = true;
  const scene = SCENES[index];
  currentSceneIndex = index;
  statusText.textContent = `Escena activa: ${scene.label}`;

  // 1. Fade a negro
  fadeEl.classList.add("is-black");
  await waitTransitionEnd(fadeEl, FADE_DURATION_MS);

  // 2. Preparar contenido sin pestañeo y precargar siguiente
  await applySceneMedia(scene);
  preloadNextScene(index);
  updateCacheCounter();

  // 3. Fade desde negro
  fadeEl.classList.remove("is-black");
  await waitTransitionEnd(fadeEl, FADE_DURATION_MS);

  // 4. Recién al terminar el fade arranca el video
  await startActiveVideo();

  isTransitioning = false;

  if (pendingSceneIndex !== null && pendingSceneIndex !== currentSceneIndex) {
    const nextIdx = pendingSceneIndex;
    pendingSceneIndex = null;
    transitionToScene(nextIdx);
  } else {
    pendingSceneIndex = null;
  }
}

async function handleVideoEnded(sourceVideoEl) {
  if (sourceVideoEl !== activeVideo) return;

  const scene = SCENES[currentSceneIndex];
  if (!scene) return;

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
    if (scene && (scene.type === "video" || scene.type === "sequence")) {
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

const app = initializeApp(FIREBASE_CONFIG);
const db = getDatabase(app);
const stateRef = ref(db, CHANNEL_PATH);

onValue(
  stateRef,
  (snapshot) => {
    const data = snapshot.val();
    if (!data || typeof data.sceneIndex !== "number") {
      statusText.textContent = "Conectado a Firebase · Esperando primera escena desde el teléfono";
      return;
    }
    if (data.ts && data.ts === lastTs && data.sceneIndex === currentSceneIndex) {
      return;
    }
    lastTs = data.ts || Date.now();
    transitionToScene(data.sceneIndex);
  },
  () => {
    statusText.textContent = "Error leyendo Firebase Realtime Database";
  }
);

initCache();