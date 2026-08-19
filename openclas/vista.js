import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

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

// Matriz de rotaciones normalizada (Verde, Azul, Fucsia)
const rotacionesTele = {
    "verde":  { "fase1": "Enseñando a la IA", "fase2": "Robot Entrenador (IKO)", "fase3": "Prompting y Comandos" },
    "azul":   { "fase1": "Robot Entrenador (IKO)", "fase2": "Prompting y Comandos", "fase3": "Enseñando a la IA" },
    "fucsia": { "fase1": "Prompting y Comandos", "fase2": "Enseñando a la IA", "fase3": "Robot Entrenador (IKO)" }
};

// 1. Obtener ID del equipo por URL (?id=verde, ?id=azul, ?id=fucsia)
const params = new URLSearchParams(window.location.search);
const idEquipo = (params.get('id') || "Desconocido").toLowerCase();

const h1Equipo = document.getElementById('nombre-equipo');
const contenedor = document.getElementById('contenedor-principal');
const mensajeFaseP = document.getElementById('mensaje-fase');
const btnCompletar = document.getElementById('btn-completar');

if (h1Equipo) {
    h1Equipo.innerText = `EQUIPO: ${idEquipo.toUpperCase()}`;
}

if (['verde', 'azul', 'fucsia'].includes(idEquipo) && contenedor) {
    contenedor.classList.add(`equipo-${idEquipo}`);
}

let faseActual = "intro";
let accionEjecutadaEstacion3 = false;

// 2. Función principal para actualizar la interfaz del equipo
function actualizarInterfaz() {
    if (faseActual === 'intro') {
        if (mensajeFaseP) mensajeFaseP.innerText = "¡Bienvenidos agentes, esta es su mesa de trabajo!";
        if (btnCompletar) btnCompletar.style.display = 'none';
        accionEjecutadaEstacion3 = false;
        return;
    } 
    
    if (faseActual === 'final') { 
        if (mensajeFaseP) mensajeFaseP.innerText = "¡Buen trabajo agentes, la creatividad ha sido salvada!";
        if (btnCompletar) btnCompletar.style.display = 'none';
        accionEjecutadaEstacion3 = false;
        return;
    }

    // Normalizar la clave de fase ("1", "2", "3" -> "fase1", "fase2", "fase3")
    let claveFase = faseActual.startsWith('fase') ? faseActual : `fase${faseActual}`;

    // Mostrar nombre de la actividad asignada a este equipo
    const actividad = rotacionesTele[idEquipo]?.[claveFase] || `Actividad activa: ${claveFase.toUpperCase()}`;
    if (mensajeFaseP) mensajeFaseP.innerText = `ACTIVIDAD: ${actividad}`;

    // Habilitar botón de finalizar reto solo en Fase 1 y Fase 2
    if (['fase1', 'fase2'].includes(claveFase) && btnCompletar) {
        btnCompletar.style.display = 'inline-block';
        btnCompletar.disabled = false;
        btnCompletar.innerText = "Completar Reto";
    } else if (btnCompletar) {
        btnCompletar.style.display = 'none';
    }

    // Verificar si a este equipo le toca la estación de Prompting / Gemini
    const esEstacion3 = actividad.toLowerCase().includes("prompting");

    if (esEstacion3) {
        if (!accionEjecutadaEstacion3) {
            accionEjecutadaEstacion3 = true;
            ejecutarCodigoEstacion3();
        }
    } else {
        accionEjecutadaEstacion3 = false;
    }
}

// 3. Código exclusivo para la Estación de Prompting
function ejecutarCodigoEstacion3() {
    window.open("https://gemini.google.com", "VentanaGemini", "width=1024,height=768,scrollbars=yes,resizable=yes");
    descargarImagenEjemplo();
}

function descargarImagenEjemplo() {
    const urlImagen = "tarjeta_ejemplo.png"; 
    const a = document.createElement('a');
    a.href = urlImagen;
    a.download = "tarjeta_ejemplo.png"; 
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// 4. Marcar fase como completada en Realtime Database
function marcarFaseCompletada() {
    let claveFase = faseActual.startsWith('fase') ? faseActual : `fase${faseActual}`;
    
    if (['fase1', 'fase2'].includes(claveFase)) {
        const refEstado = ref(db, `kermesse/estadoEquipos/${idEquipo}/${claveFase}`);
        
        set(refEstado, "completado")
            .then(() => {
                console.log(`Fase ${claveFase} marcada como completada para ${idEquipo}`);
                if (btnCompletar) {
                    btnCompletar.innerText = "¡Reto Completado!";
                    btnCompletar.disabled = true;
                }
            })
            .catch((error) => console.error("Error al actualizar estado en Firebase:", error));
    }
}

// Event listener para el botón de completar
btnCompletar?.addEventListener('click', () => {
    marcarFaseCompletada();
});

// 5. Escuchar cambios de fase global en tiempo real
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    faseActual = String(snapshot.val() || "intro").toLowerCase();
    
    // Verificar si la fase actual ya había sido completada por este equipo previamente
    let claveFase = faseActual.startsWith('fase') ? faseActual : `fase${faseActual}`;
    if (['fase1', 'fase2'].includes(claveFase)) {
        const refEstadoIndividual = ref(db, `kermesse/estadoEquipos/${idEquipo}/${claveFase}`);
        onValue(refEstadoIndividual, (subSnap) => {
            const estadoActual = subSnap.val();
            actualizarInterfaz();
            if (estadoActual === 'completado' && btnCompletar) {
                btnCompletar.innerText = "¡Reto Completado!";
                btnCompletar.disabled = true;
            }
        }, { onlyOnce: true });
    } else {
        actualizarInterfaz();
    }
});