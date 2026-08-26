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

let timerInterval = null;
let audioActual = null;
let estadoEquiposData = {}; 
let faseActualGlobal = 'intro'; // Guardamos la fase actual globalmente

function iniciarCronometro(elementoId) {
    clearInterval(timerInterval);
    let tiempoRestante = 600; 
    const display = document.getElementById(elementoId);
    if (!display) return;

    timerInterval = setInterval(() => {
        let minutos = Math.floor(tiempoRestante / 60);
        let segundos = tiempoRestante % 60;
        
        display.innerText = `${minutos}:${segundos < 10 ? '0' : ''}${segundos}`;
        
        if (tiempoRestante <= 0) {
            clearInterval(timerInterval);
            display.innerText = "¡TIEMPO!";
        }
        tiempoRestante--;
    }, 1000);
}

const rotacionesTele = {
    "verde":  { "fase1": "Enseñando a la IA", "fase2": "Robot Entrenador (IKO)", "fase3": "Prompting y Comandos" },
    "azul":   { "fase1": "Robot Entrenador (IKO)", "fase2": "Prompting y Comandos", "fase3": "Enseñando a la IA" },
    "fucsia": { "fase1": "Prompting y Comandos", "fase2": "Enseñando a la IA", "fase3": "Robot Entrenador (IKO)" }
};

// Función centralizada para reproducir el audio según la fase
function reproducirAudioFase(fase) {
    if (audioActual) {
        audioActual.pause();
        audioActual.currentTime = 0;
    }

    let nombreAudio = null;
    if (fase === 'intro') {
        nombreAudio = 'audios/audio_intro.mp3';
    } else if (fase === 'final') {
        nombreAudio = 'audios/audio_final.mp3';
    } else if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(fase)) {
        const claveFase = fase.startsWith('fase') ? fase : `fase${fase}`;
        nombreAudio = `audios/audio_${claveFase}.mp3`;
    }

    if (nombreAudio) {
        audioActual = new Audio(nombreAudio);
        
        audioActual.play().then(() => {
            if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(fase)) {
                audioActual.onended = () => {
                    const claveFase = fase.startsWith('fase') ? fase : `fase${fase}`;
                    iniciarCronometro(`cronometro-${claveFase}`);
                };
            }
        }).catch(err => {
            console.log("El navegador bloqueó el audio automático:", err);
            if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(fase)) {
                const claveFase = fase.startsWith('fase') ? fase : `fase${fase}`;
                iniciarCronometro(`cronometro-${claveFase}`);
            }
        });
    }
}

// A. Escuchar la fase global
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    faseActualGlobal = String(snapshot.val() || 'intro').toLowerCase();
    console.log("Fase actual en Tele:", faseActualGlobal);

    clearInterval(timerInterval);

    const pantallas = ['intro', 'fase1', 'fase2', 'fase3', 'final'];
    pantallas.forEach(p => {
        const el = document.getElementById(`pantalla-${p}`);
        if (el) el.style.display = 'none';
    });

    const pantallaActiva = document.getElementById(`pantalla-${faseActualGlobal}`);
    if (pantallaActiva) pantallaActiva.style.display = 'block';

    actualizarTablasEstado(faseActualGlobal);
    reproducirAudioFase(faseActualGlobal);
});

// B. Escuchar la señal de re-producir audio enviada desde el Admin
const referenciaTriggerAudio = ref(db, `kermesse/triggerAudio`);
onValue(referenciaTriggerAudio, (snapshot) => {
    const timestamp = snapshot.val();
    if (!timestamp) return;
    
    console.log("Señal de reinicio de audio recibida desde Admin");
    reproducirAudioFase(faseActualGlobal);
});

// C. Escuchar en tiempo real las respuestas de los equipos
const referenciaEquipos = ref(db, `kermesse/estadoEquipos`);

onValue(referenciaEquipos, (snapshot) => {
    estadoEquiposData = snapshot.val() || {};
    const faseActual = document.querySelector('.pantalla-tele[style*="display: block"]')?.id.replace('pantalla-', '') || 'intro';
    actualizarTablasEstado(faseActual);
});

// Función auxiliar para renderizar los estados
function actualizarTablasEstado(fase) {
    ['verde', 'azul', 'fucsia'].forEach(color => {
        if (fase === 'intro' || fase === 'final') {
            document.querySelectorAll(`.status-${color}`).forEach(s => s.innerText = "Incompleto");
        } else if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(fase)) {
            const claveFase = fase.startsWith('fase') ? fase : `fase${fase}`;
            const asignacion = rotacionesTele[color]?.[claveFase] || "Pendiente";
            const numFase = claveFase.replace('fase', 'f');
            
            const spanActividad = document.getElementById(`act-${color}-${numFase}`);
            const spanEstado = document.getElementById(`estado-${color}-${numFase}`);
            
            if (spanActividad) spanActividad.innerText = asignacion;
            
            if (spanEstado) {
                const estado = estadoEquiposData[color]?.[claveFase];
                if (estado === 'completado') {
                    spanEstado.innerText = "Completado";
                    spanEstado.style.color = "#00ff66";
                } else {
                    spanEstado.innerText = "En progreso";
                    spanEstado.style.color = "#ffffff";
                }
            }
        }
    });
}