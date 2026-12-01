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
      ts: Date.now()
    });
    connStatus.textContent = `En pantalla: ${scene.label}`;
  } catch (_) {
    connStatus.textContent = "Error al enviar la escena a Firebase";
  }
}

function buildButtons() {
  SCENES.forEach((scene, index) => {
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
    buttonsContainer.appendChild(btn);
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
      connStatus.textContent = `En pantalla: ${scene.label}`;
    }
  },
  () => {
    connStatus.textContent = "Error de conexión con Realtime Database";
  }
);