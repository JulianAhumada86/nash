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

// Atamos la función a 'window' para que el HTML pueda acceder a ella
window.cambiarFase = (fase) => {
  const referencia = ref(db, `kermesse/estadoGlobal/faseActual`);
  set(referencia, fase)
    .then(() => console.log(`Fase cambiada a: ${fase}`))
    .catch((error) => console.error("Error al cambiar fase:", error));

};

// Función para reiniciar todo el estado del juego
window.reiniciarJuego = () => {
  const confirmar = confirm("¿Estás seguro de que querés reiniciar el juego? Se restablecerá la fase a 'intro' y se borrarán las tareas completadas por los equipos.");
  if (!confirmar) return;

  const refFase = ref(db, `kermesse/estadoGlobal/faseActual`);
  const refEquipos = ref(db, `kermesse/estadoEquipos`);

  Promise.all([
    set(refFase, "intro"),
    set(refEquipos, null) // Limpia el historial de estados de los equipos
  ])
    .then(() => {
      alert("¡Juego reiniciado correctamente!");
      console.log("Estado global e historial de equipos reiniciados.");
    })
    .catch((error) => console.error("Error al reiniciar juego:", error));
};