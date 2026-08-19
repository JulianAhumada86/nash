// 1. Importar Firebase directamente desde internet
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, set } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCGKEwaP2xfGDnRsh3ifF0_semXhom7CQw",
  authDomain: "prueba-ade69.firebaseapp.com",
  databaseURL: "https://prueba-ade69-default-rtdb.firebaseio.com",
  projectId: "prueba-ade69",
  storageBucket: "prueba-ade69.firebasestorage.app",
  messagingSenderId: "99537890843",
  appId: "1:99537890843:web:7ef1ae9406f420534652be",
  measurementId: "G-JWW4H4RYNC"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Atamos la función a 'window' para que el HTML pueda acceder a ella sin importar el scope del módulo
window.cambiarFase = (fase) => {
  // Ahora guardamos un estado global, no por equipo
  const referencia = ref(db, `kermesse/estadoGlobal/faseActual`);
  set(referencia, fase)
    .then(() => console.log(`Fase cambiada a: ${fase}`))
    .catch((error) => console.error("Error:", error));
}