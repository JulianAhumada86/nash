import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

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

// 1. Obtener ID del equipo por URL (ej: VISTA.html?id=verde)
const params = new URLSearchParams(window.location.search);
const idEquipo = params.get('id') || "Desconocido";

document.getElementById('nombre-equipo').innerText = `Equipo: ${idEquipo.toUpperCase()}`;

let faseAnterior = "";
let accionEjecutadaFase3 = false; // Bandera para que se abra y descargue solo 1 vez al entrar

// 2. Escuchar la fase global
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    const fase = snapshot.val() || "intro";

    const mensajeFaseP = document.getElementById('mensaje-fase');

    // Mensaje personalizado según la fase
    if (fase === 'intro') {
        mensajeFaseP.innerText = "¡Bienvenidos agentes, esta es su mesa de trabajo!";
    }else if (fase === 'final') { 
        mensajeFaseP.innerText = "¡Buen trabajo agentes, la creatividad a sido salvada!";
    }
    else if (fase === 'fase3') {
        mensajeFaseP.innerText = "🤖 Fase 3 en curso: Preparando entorno de IA y descarga de recursos...";
    } else {
        mensajeFaseP.innerText = `Activa la fase de juego: ${fase.toUpperCase()}`;
    }

    // ... (el resto de tu lógica para abrir Gemini y descargar la imagen en fase 3 sigue igual)


    // Si salimos de la fase 3, reiniciamos la bandera por si vuelven a entrar
    if (fase !== "fase3") {
        accionEjecutadaFase3 = false;
    }

    // Si es fase 3 y todavía no se ejecutó en esta pasada
    if (fase === "fase3" && !accionEjecutadaFase3) {
        accionEjecutadaFase3 = true;

        // A. Abrir Gemini en una nueva pestaña
        // A. Abrir Gemini en una NUEVA VENTANA independiente (con tamaño configurable o maximizada)
        window.open("https://gemini.google.com", "VentanaGemini", "width=1024,height=768,scrollbars=yes,resizable=yes");

        // B. Descargar la imagen de ejemplo automáticamente
        descargarImagenEjemplo();
    }
});

// Función auxiliar para forzar la descarga del archivo de imagen
function descargarImagenEjemplo() {
    const urlImagen = "tarjeta_ejemplo.png"; // Asegúrate de tener este archivo en la misma carpeta
    const a = document.createElement('a');
    a.href = urlImagen;
    a.download = "tarjeta_ejemplo.png"; // Nombre con el que se descargará en la compu
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}