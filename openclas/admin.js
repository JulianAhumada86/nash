// 1. Importar Firebase directamente desde internet
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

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

// Variables de estado
let faseActualGlobal = "intro";
let estadoEquipos = {};

// Matriz de rotación (la misma que tienen los equipos para saber dónde están)
const rotaciones = {
    "verde": { "fase1": 1, "fase2": 2, "fase3": 3 },
    "azul": { "fase1": 2, "fase2": 3, "fase3": 1 },
    "fucsia": { "fase1": 3, "fase2": 1, "fase3": 2 }
};

// Escuchar la fase global
onValue(ref(db, `kermesse/estadoGlobal/faseActual`), (snapshot) => {
    faseActualGlobal = snapshot.val() || "intro";
    renderizarTablero();
});

// Escuchar el estado de los equipos
onValue(ref(db, `kermesse/estadoEquipos`), (snapshot) => {
    estadoEquipos = snapshot.val() || {};
    renderizarTablero();
});

// Atamos la función a 'window' para que el HTML pueda acceder a ella
window.cambiarFase = (fase) => {
    const referencia = ref(db, `kermesse/estadoGlobal/faseActual`);
    set(referencia, fase)
        .then(() => console.log(`Fase cambiada a: ${fase}`))
        .catch((error) => console.error("Error al cambiar fase:", error));
};

// Función para renderizar las tarjetitas de los equipos en el panel
function renderizarTablero() {
    const tablero = document.getElementById('tablero-equipos');
    if (!tablero) return;

    tablero.innerHTML = ""; // Limpiamos antes de dibujar

    const equipos = ["verde", "azul", "fucsia"];

    equipos.forEach(equipo => {
        // Determinar en qué estación está el equipo actualmente
        let estacionActual = "-";
        if (['fase1', 'fase2', 'fase3'].includes(faseActualGlobal)) {
            estacionActual = `Estación ${rotaciones[equipo][faseActualGlobal]}`;
        } else if (faseActualGlobal === 'intro') {
            estacionActual = "Esperando inicio...";
        } else if (faseActualGlobal === 'final') {
            estacionActual = "Misión Final";
        }

        // Determinar si en la fase actual el equipo ya completó la tarea
        let completado = false;
        if (estadoEquipos[equipo] && estadoEquipos[equipo][faseActualGlobal] === "completado") {
            completado = true;
        }

        const claseBadge = completado ? "completado" : "pendiente";
        const textoBadge = completado ? "COMPLETADO" : "PENDIENTE";

        // Armar el HTML de la tarjeta
        tablero.innerHTML += `
            <div class="card-equipo ${equipo}">
                <h3 style="text-transform: uppercase;">Equipo ${equipo}</h3>
                <p style="font-size: 0.9rem; color: #ccc;">Ubicación: <strong>${estacionActual}</strong></p>
                <div class="estado-badge ${claseBadge}">${textoBadge}</div>
                <br>
                <button onclick="toggleEstadoEquipo('${equipo}')" style="padding: 8px 12px; font-size: 0.8rem; cursor: pointer;">
                    Forzar / Alternar Estado
                </button>
            </div>
        `;
    });
}

// Función para marcar manualmente como completado/pendiente a un equipo
window.toggleEstadoEquipo = (equipo) => {
    if (!['fase1', 'fase2', 'fase3'].includes(faseActualGlobal)) {
        alert("Solo puedes modificar el estado de las tareas durante las Fases 1, 2 o 3.");
        return;
    }

    const estadoActual = estadoEquipos[equipo] && estadoEquipos[equipo][faseActualGlobal] === "completado" 
        ? "pendiente" 
        : "completado";

    const refEstado = ref(db, `kermesse/estadoEquipos/${equipo}/${faseActualGlobal}`);
    set(refEstado, estadoActual)
        .then(() => console.log(`Estado de ${equipo} en ${faseActualGlobal} cambiado a ${estadoActual}`))
        .catch((error) => console.error("Error cambiando estado:", error));
};

// Función para disparar el audio en la tele
window.dispararAudioTele = () => {
    // Mandamos un timestamp para que Firebase registre un cambio nuevo cada vez que presionamos el botón
    const refAudio = ref(db, `kermesse/triggerAudio`);
    set(refAudio, Date.now())
        .then(() => alert("¡Señal de audio enviada a la Tele!"))
        .catch((error) => console.error("Error al enviar señal de audio:", error));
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