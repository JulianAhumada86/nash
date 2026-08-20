// 1. Importaciones de Firebase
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

// 4. Capturar equipo desde la URL (Soporta colores: verde, azul, fucsia)
const params = new URLSearchParams(window.location.search);
const idEquipo = (params.get('id') || "verde").toLowerCase();

const elNombre = document.getElementById('nombre-equipo');
if (elNombre) {
    elNombre.innerText = `AGENTE: EQUIPO ${idEquipo.toUpperCase()}`;
}

// 5. Matriz de rotación y misiones de Prompting (Estación 3) por equipo (4 por equipo)
const rotaciones = {
    "verde": { 
        "fase1": 1, "fase2": 2, "fase3": 3, 
        "misiones": [
            "Messi con la camiseta de Boca tomando mate en la luna",
            "Un perro astronauta bailando cumbia en Marte",
            "Un robot gigante cocinando pizzas en el Obelisco",
            "Un gato ninja surfeando sobre un arcoíris"
        ]
    }, 
    "azul": { 
        "fase1": 2, "fase2": 3, "fase3": 1, 
        "misiones": [
            "Spiderman comiendo una empanada sobre el Obelisco",
            "Batman andando en monopatín por la Cordillera de los Andes",
            "Un pingüino con bufanda tomando un helado en la playa",
            "Un auto volador hecho de caramelos y chocolate"
        ]
    }, 
    "fucsia": { 
        "fase1": 3, "fase2": 1, "fase3": 2, 
        "misiones": [
            "Un dinosaurio con anteojos de sol manejando un auto de carreras",
            "Un león con traje de superhéroe volando por la ciudad",
            "Un oso panda tocando la guitarra eléctrica en un concierto",
            "Una nave espacial con forma de hamburguesa llegando a la Tierra"
        ]
    }
};

// Función para registrar fase completada en Firebase
function marcarFaseCompletada() {
    if (!faseActualGlobal) return;
    let claveFase = faseActualGlobal.startsWith('fase') ? faseActualGlobal : `fase${faseActualGlobal}`;
    
    if (['fase1', 'fase2', 'fase3'].includes(claveFase)) {
        const refEstado = ref(db, `kermesse/estadoEquipos/${idEquipo}/${claveFase}`);
        set(refEstado, "completado")
            .then(() => console.log(`Fase ${claveFase} completada por ${idEquipo}`))
            .catch((error) => console.error("Error al actualizar Firebase:", error));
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
                ? "<h2>¡Prepárense Agentes!</h2><p>Miren la pantalla principal para recibir las instrucciones de la misión central.</p>"
                : "<h2>¡Misión Cumplida!</h2><p>Vuelvan a la base central con sus robots para La Fábrica de Inventos Imposibles.</p>";
        }
            
    } else if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(faseActualGlobal)) {
        const claveFase = faseActualGlobal.startsWith('fase') ? faseActualGlobal : `fase${faseActualGlobal}`;
        const datosEquipo = rotaciones[idEquipo] || rotaciones["verde"];
        
        if (datosEquipo) {
            const actividadAsignada = datosEquipo[claveFase];
            
            // Si la actividad asignada es la Estación 3, renderizamos las 4 misiones
            if (actividadAsignada === 3) {
                const contMisiones = document.getElementById('contenedor-misiones');
                if (contMisiones && datosEquipo.misiones) {
                    contMisiones.innerHTML = datosEquipo.misiones.map((m, i) => `
                        <div style="background: rgba(0,0,0,0.4); padding: 12px; border-radius: 8px; border-left: 4px solid #ff007f;">
                            <strong style="color: #ff99cc; display: block; margin-bottom: 5px; text-align: center;">Opcion ${i + 1}:</strong>
                            <span style="color: #ffffff; font-size: 1.1rem;display: block; text-align: center;">${m}</span>
                        </div>
                    `).join('');
                }
            }
            
            if (actividadAsignada && divsActividades[actividadAsignada]) {
                divsActividades[actividadAsignada].style.display = 'block';
            }
        }
    }
});

// 7. Lista Única de Palabras Correctas para la Estación 1
const PALABRAS_CORRECTAS = [
    "AMOR", 
    "PIEL", 
    "HUMOR", 
    "OREJA", 
    "AMABILIDAD"
];

function limpiarTexto(texto) {
    return texto.trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll(/\s/g, "");
}

// 8. Event Listener para Validaciones
document.addEventListener('click', (e) => {
    // Verificación Estación 1 (5 palabras individuales)
    if (e.target && e.target.id === 'btn-verificar') {
        let todasCorrectas = true;

        for (let i = 1; i <= 5; i++) {
            const input = document.getElementById(`input-p${i}`);
            const feedback = document.getElementById(`feedback-p${i}`);
            
            if (!input || !feedback) continue;

            const valorIngresado = limpiarTexto(input.value);
            const palabraCorrecta = limpiarTexto(PALABRAS_CORRECTAS[i - 1]);

            if (valorIngresado === palabraCorrecta && valorIngresado !== "") {
                input.style.borderColor = "#00ff66";
                feedback.style.color = "#00ff66";
                feedback.innerText = "✓ Correcto";
            } else {
                input.style.borderColor = "#ff3355";
                feedback.style.color = "#ff3355";
                feedback.innerText = "✗ Incorrecto";
                todasCorrectas = false;
            }
        }

        const resultadoP = document.getElementById('resultado-secreto');
        if (todasCorrectas) {
            resultadoP.style.color = "#00ff66";
            resultadoP.innerText = "¡EXCELENTE! Descifraron todas las palabras.";
            marcarFaseCompletada();
        } else {
            resultadoP.style.color = "#ff3355";
            resultadoP.innerText = "Revisen las palabras marcadas en rojo.";
        }
    }

    // Verificación Estación 2 (Ruta IKO A->B->C)
    if (e.target && e.target.id === 'btn-bailar') {
        const resultadoP2 = document.getElementById('resultado-bailar');
        const inputBailar = document.getElementById('input-bailar').value.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",", "");
        
        if (inputBailar === "BAILAR" || inputBailar === "IKO2040" || inputBailar === "ABC") {
            resultadoP2.style.color = "#00ff66";
            resultadoP2.innerText = "¡INCREÍBLE! El robot IKO llegó a la meta.";
            marcarFaseCompletada();
        } else {
            resultadoP2.style.color = "#ff3355";
            resultadoP2.innerText = "Código incorrecto. ¡Asegúrense de esquivar los obstáculos!";
        }
    }
});