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

// Función para el cronómetro de 10 minutos (600 segundos)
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

// Matriz de asignación de actividades para la Tele
const rotacionesTele = {
    "verde":    { "fase1": "Actividad 1", "fase2": "Actividad 2", "fase3": "Actividad 3" },
    "amarillo": { "fase1": "Actividad 2", "fase2": "Actividad 3", "fase3": "Actividad 1" },
    "rojo":     { "fase1": "Actividad 3", "fase2": "Actividad 1", "fase3": "Actividad 2" }
};

// Desbloquear audio del navegador con el botón inicial de la Tele
document.getElementById('btn-iniciar-audio').addEventListener('click', (e) => {
    e.target.style.display = 'none';
    console.log("Audio habilitado en la Tele.");
});

// Referencia a la fase global en Firebase
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    const fase = snapshot.val() || 'intro';
    console.log("Fase actual en Tele:", fase);

    // 1. Detener audio anterior y limpiar cronómetro previo
    if (audioActual) {
        audioActual.pause();
        audioActual.currentTime = 0;
    }
    clearInterval(timerInterval);

    // 2. Ocultar todas las pantallas y mostrar la activa
    const pantallas = ['intro', 'fase1', 'fase2', 'fase3', 'final'];
    pantallas.forEach(p => {
        const el = document.getElementById(`pantalla-${p}`);
        if (el) el.style.display = 'none';
    });

    const pantallaActiva = document.getElementById(`pantalla-${fase}`);
    if (pantallaActiva) pantallaActiva.style.display = 'block';

    // 3. Actualizar la tabla de estados y actividades
    ['verde', 'amarillo', 'rojo'].forEach(color => {
        if (fase === 'intro' || fase === 'final') {
            document.querySelectorAll(`.status-${color}`).forEach(s => s.innerText = "Incompleto");
        } else {
            // Actividad que le toca según la rotación
            const asignacion = rotacionesTele[color][fase];
            
            // Buscamos el span de la actividad y el del estado en esta fase específica
            const spanActividad = document.getElementById(`act-${color}-${fase.replace('fase','f')}`);
            const spanEstado = document.getElementById(`estado-${color}-${fase.replace('fase','f')}`);
            
            if (spanActividad) spanActividad.innerText = asignacion;
            
            // Por ahora queda en "Incompleto" o "En progreso" (preparado para la base de datos futura)
            if (spanEstado) {
                spanEstado.innerText = "En progreso"; // O "Incompleto" según prefieras por defecto
            }
        }
    });
    // 4. Reproducir el audio correspondiente según la fase en la que estemos
    let nombreAudio = null;
    if (fase === 'intro') {
        nombreAudio = 'audios/audio_intro.mp3';
    } else if (fase === 'final') {
        nombreAudio = 'audios/audio_final.mp3';
    } else if (['fase1', 'fase2', 'fase3'].includes(fase)) {
        nombreAudio = `audios/audio_${fase}.mp3`;
    }

    if (nombreAudio) {
        audioActual = new Audio(nombreAudio);
        
        audioActual.play().then(() => {
            // Si es una fase de juego, al terminar el audio arranca el cronómetro
            if (['fase1', 'fase2', 'fase3'].includes(fase)) {
                audioActual.onended = () => {
                    iniciarCronometro(`cronometro-${fase}`);
                };
            }
        }).catch(err => {
            console.log("El navegador bloqueó el audio automático o falta el archivo .mp3:", err);
            // Si falla el audio en una fase, arrancamos el crono directamente de respaldo
            if (['fase1', 'fase2', 'fase3'].includes(fase)) {
                iniciarCronometro(`cronometro-${fase}`);
            }
        });
    }
});