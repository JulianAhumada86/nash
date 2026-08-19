// 1. Importaciones de Firebase (se añade 'set')
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// 2. Configuración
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

// 3. Inicializar DB
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Variable global para rastrear la fase en curso
let faseActualGlobal = "intro";

// 4. Capturar equipo desde la URL (ej: equipo.html?id=azul)
const params = new URLSearchParams(window.location.search);
const idEquipo = (params.get('id') || "verde").toLowerCase();

const elNombre = document.getElementById('nombre-equipo');
if (elNombre) {
    elNombre.innerText = `Agentes Equipo: ${idEquipo.toUpperCase()}`;
}

// 5. Matriz de rotación (Verde, Azul, Fucsia)
const rotaciones = {
    "verde":  { "fase1": 1, "fase2": 2, "fase3": 3, "mision": "Patear un penal" }, 
    "azul":   { "fase1": 2, "fase2": 3, "fase3": 1, "mision": "Ordenar la mochila" }, 
    "fucsia": { "fase1": 3, "fase2": 1, "fase3": 2, "mision": "Cambiar foco de luz" }  
};

// Función auxiliar para registrar la fase completada en Firebase
function marcarFaseCompletada() {
    if (!faseActualGlobal) return;
    let claveFase = faseActualGlobal.startsWith('fase') ? faseActualGlobal : `fase${faseActualGlobal}`;
    
    if (['fase1', 'fase2', 'fase3'].includes(claveFase)) {
        const refEstado = ref(db, `kermesse/estadoEquipos/${idEquipo}/${claveFase}`);
        set(refEstado, "completado")
            .then(() => {
                console.log(`Fase ${claveFase} marcada como completada para ${idEquipo}`);
            })
            .catch((error) => console.error("Error al actualizar estado en Firebase:", error));
    }
}

// 6. Escuchar la "Fase Global"
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    faseActualGlobal = String(snapshot.val() || 'intro').toLowerCase();
    if (!faseActualGlobal) return; 
    
    const divEspera = document.getElementById('mensaje-espera');
    const divsActividades = {
        1: document.getElementById('actividad-1'),
        2: document.getElementById('actividad-2'),
        3: document.getElementById('actividad-3')
    };

    if (divEspera) divEspera.style.display = 'none';
    Object.values(divsActividades).forEach(div => { if (div) div.style.display = 'none'; });

    if (faseActualGlobal === 'intro' || faseActualGlobal === 'final') {
        if (divEspera) {
            divEspera.style.display = 'block';
            divEspera.innerHTML = faseActualGlobal === 'intro' 
                ? "<h2>¡Prepárense Agentes!</h2><p>Miren la pantalla principal del Colegio Nash.</p>"
                : "<h2>¡Completaron los desafios!</h2><p>Vuelvan a la base central con sus robots para la mision final.</p>";
        }
            
    } else if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(faseActualGlobal)) {
        const claveFase = faseActualGlobal.startsWith('fase') ? faseActualGlobal : `fase${faseActualGlobal}`;
        const datosEquipo = rotaciones[idEquipo];
        
        if (datosEquipo) {
            const actividadAsignada = datosEquipo[claveFase];
            const elTarea = document.getElementById('tarea-equipo');
            if (elTarea) elTarea.innerText = datosEquipo.mision;
            
            if (actividadAsignada && divsActividades[actividadAsignada]) {
                divsActividades[actividadAsignada].style.display = 'block';
            }
        }
    }
});

// 7. Mensajes Secretos por Equipo
let MENSAJE_SECRETO_CORRECTO = "";

if (idEquipo === "verde") {
    MENSAJE_SECRETO_CORRECTO = "La computadora calcula muy rápido, pero las ideas mágicas y divertidas solo salen de la imaginación de los chicos del Nash";
} else if (idEquipo === "azul") {
    MENSAJE_SECRETO_CORRECTO = "Una máquina puede copiar un dibujo, pero inventar cosas nuevas con una sonrisa es un superpoder de la familia del Nash";
} else { // fucsia
    MENSAJE_SECRETO_CORRECTO = "La inteligencia artificial es como un robot rápido, pero la verdadera creatividad la ponemos nosotros trabajando juntos en familia en el Nash";
}

// 8. Event Listener unificado
document.addEventListener('click', (e) => {
    // Verificación Estación 1
    if (e.target && e.target.id === 'btn-verificar') {
        const inputVal = document.getElementById('input-mensaje-secreto').value.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",", "");
        const resultadoP = document.getElementById('resultado-secreto');
        const secretoLimpio = MENSAJE_SECRETO_CORRECTO.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",", "");

        if (inputVal === secretoLimpio) {
            resultadoP.style.color = "#00ff66";
            resultadoP.innerText = "¡EXCELENTE! Mensaje correcto, la IA ha aprendido.";
            marcarFaseCompletada();
        } else {
            resultadoP.style.color = "#ff3355";
            resultadoP.innerText = "Incorrecto. ¡Vuelvan a revisar el dorso de las fotos!";
        }
    }

    // Verificación Estación 2
    if (e.target && e.target.id === 'btn-bailar') {
        const resultadoP2 = document.getElementById('resultado-bailar');
        const inputBailar = document.getElementById('input-bailar').value.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",", "");
        
        if (inputBailar === "BAILAR") {
            resultadoP2.style.color = "#00ff66";
            resultadoP2.innerText = "¡EXCELENTE! Bailar es la clave.";
            marcarFaseCompletada();
        } else {
            resultadoP2.style.color = "#ff3355";
            resultadoP2.innerText = "Incorrecto. Esa no es la clave.";
        }
    }
});