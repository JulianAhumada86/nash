import { FIREBASE_CONFIG, CHANNEL_PATH, SCENES } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const buttonsContainer = document.getElementById("scene-buttons");
const connStatus = document.getElementById("conn-status");

const app = initializeApp(FIREBASE_CONFIG);
const db = getDatabase(app);
const stateRef = ref(db, CHANNEL_PATH);

const buttons = [];
let activeIndex = -1;

function highlightActiveButton(index) {
  activeIndex = index;
  buttons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === activeIndex);
  });
}

async function selectScene(index) {
  const scene = SCENES[index];
  if (!scene) return;

  highlightActiveButton(index);
  connStatus.textContent = `Enviando: ${scene.label}...`;

  try {
    await set(stateRef, {
      sceneIndex: index,
      sceneId: scene.id,
      action: "enter",
      ts: Date.now()
    });
    connStatus.textContent = `En pantalla: ${scene.label}`;
  } catch (_) {
    connStatus.textContent = "Error al enviar la escena a Firebase";
  }
}

async function triggerAnimation(index) {
  const scene = SCENES[index];
  if (!scene) return;

  highlightActiveButton(index);
  connStatus.textContent = `Iniciando animación: ${scene.label}...`;

  try {
    await set(stateRef, {
      sceneIndex: index,
      sceneId: scene.id,
      action: "trigger",
      ts: Date.now()
    });
    connStatus.textContent = `Animación en curso: ${scene.label}`;
  } catch (_) {
    connStatus.textContent = "Error al iniciar la animación";
  }
}

function buildButtons() {
  buttonsContainer.innerHTML = "";
  buttons.length = 0;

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

buildButtons();

onValue(
  stateRef,
  (snapshot) => {
    const data = snapshot.val();
    if (!data || typeof data.sceneIndex !== "number") {
      connStatus.textContent = "Listo · Tocá una escena para proyectar";
      return;
    }
    highlightActiveButton(data.sceneIndex);
    const scene = SCENES[data.sceneIndex];
    if (scene) {
      connStatus.textContent =
        data.action === "trigger"
          ? `Animación en curso: ${scene.label}`
          : `En pantalla: ${scene.label}`;
    }
  },
  () => {
    connStatus.textContent = "Error de conexión con Realtime Database";
  }
);