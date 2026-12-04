import { POLL_INTERVAL_MS, SCENES } from "./local_config.js";

const CANAL = window.CANAL_ACTIVO || "canal1";
const ENDPOINT = `/api/estado/${CANAL}`;
const POLL_MS = typeof POLL_INTERVAL_MS === "number" ? POLL_INTERVAL_MS : 200;

const buttonsContainer = document.getElementById("scene-buttons");
const connStatus = document.getElementById("conn-status");

const buttons = [];
let activeIndex = -1;

function highlightActiveButton(index) {
  activeIndex = index;
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === activeIndex);
  });
}

async function postState(payload) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
}

async function selectScene(index) {
  const scene = SCENES[index];
  if (!scene) return;

  highlightActiveButton(index);
  connStatus.textContent = `[${CANAL}] Enviando: ${scene.label}...`;

  try {
    await postState({
      sceneIndex: index,
      sceneId: scene.id,
      action: "enter",
      ts: Date.now()
    });
    connStatus.textContent = `[${CANAL}] En pantalla: ${scene.label}`;
  } catch (_) {
    connStatus.textContent = `[${CANAL}] Error enviando al servidor local`;
  }
}

async function triggerAnimation(index) {
  const scene = SCENES[index];
  if (!scene) return;

  highlightActiveButton(index);
  connStatus.textContent = `[${CANAL}] Iniciando animación: ${scene.label}...`;

  try {
    await postState({
      sceneIndex: index,
      sceneId: scene.id,
      action: "trigger",
      ts: Date.now()
    });
    connStatus.textContent = `[${CANAL}] Animación en curso: ${scene.label}`;
  } catch (_) {
    connStatus.textContent = `[${CANAL}] Error iniciando animación`;
  }
}

function buildButtons() {
  buttonsContainer.innerHTML = "";
  buttons.length = 0;

  if (!Array.isArray(SCENES) || SCENES.length === 0) {
    connStatus.textContent = `[${CANAL}] No hay escenas en local_config.js`;
    return;
  }

  SCENES.forEach((scene, index) => {
    const row = document.createElement("div");
    row.className = "scene-row";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "scene-btn";

    const labelSpan = document.createElement("span");
    labelSpan.className = "scene-label";
    labelSpan.textContent = scene.label;

    const pillSpan = document.createElement("span");
    pillSpan.className = `pill ${scene.loop ? "loop" : "noloop"}`;
    pillSpan.textContent = scene.loop ? "Bucle" : "No bucle";

    btn.append(labelSpan, pillSpan);
    btn.addEventListener("click", () => selectScene(index));

    buttons.push(btn);
    row.appendChild(btn);

    if (scene.type === "photo_video_photo" || scene.type === "photo_video_loop") {
      const animBtn = document.createElement("button");
      animBtn.type = "button";
      animBtn.className = "anim-btn";
      animBtn.textContent = "Iniciar animación";
      animBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerAnimation(index);
      });
      row.appendChild(animBtn);
    }

    buttonsContainer.appendChild(row);
  });
}

async function syncRemote() {
  try {
    const res = await fetch(ENDPOINT, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (typeof data.sceneIndex !== "number") return;
    highlightActiveButton(data.sceneIndex);
    const scene = SCENES[data.sceneIndex];
    if (scene) {
      connStatus.textContent =
        data.action === "trigger"
          ? `[${CANAL}] Animación en curso: ${scene.label}`
          : `[${CANAL}] En pantalla: ${scene.label}`;
    }
  } catch (_) {
    connStatus.textContent = `[${CANAL}] Sin conexión con server.py`;
  }
}

buildButtons();
syncRemote();
setInterval(syncRemote, POLL_MS);