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

// 5. Matriz de rotación y misiones de Prompting
const rotaciones = {
    "verde": { 
        "fase1": 1, "fase2": 2, "fase3": 3, 
        "misiones": [
            "MESSI CON LA CAMISETA DE BOCA TOMANDO MATE EN LA LUNA",
            "UN PERRO ASTRONAUTA BAILANDO CUMBIA EN MARTE",
            "UN ROBOT GIGANTE COCINANDO PIZZAS EN EL OBELISCO",
            "UN GATO NINJA SURFEANDO SOBRE UN ARCOÍRIS"
        ]
    }, 
    "azul": { 
        "fase1": 2, "fase2": 3, "fase3": 1, 
        "misiones": [
            "SPIDERMAN COMIENDO UNA EMPANADA SOBRE EL OBELISCO",
            "BATMAN ANDANDO EN MONOPATÍN POR LA CORDILLERA DE LOS ANDES",
            "UN PINGÜINO CON BUFANDA TOMANDO UN HELADO EN LA PLAYA",
            "UN AUTO VOLADOR HECHO DE CARAMELOS Y CHOCOLATE"
        ]
    }, 
    "fucsia": { 
        "fase1": 3, "fase2": 1, "fase3": 2, 
        "misiones": [
            "UN DINOSAURIO CON ANTEOJOS DE SOL MANEJANDO UN AUTO DE CARRERAS",
            "UN LEÓN CON TRAJE DE SUPERHÉROE VOLANDO POR LA CIUDAD",
            "UN OSO PANDA TOCANDO LA GUITARRA ELÉCTRICA EN UN CONCIERTO",
            "UNA NAVE ESPACIAL CON FORMA DE HAMBURGUESA LLEGANDO A LA TIERRA"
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
                ? "<h2>¡PREPÁRENSE AGENTES!</h2><p>MIREN LA PANTALLA PRINCIPAL PARA RECIBIR LAS INSTRUCCIONES.</p>"
                : "<h2>¡MISIÓN CUMPLIDA!</h2><p>VUELVAN A LA BASE CENTRAL CON SUS ROBOTS.</p>";
        }
    } else if (['fase1', 'fase2', 'fase3', '1', '2', '3'].includes(faseActualGlobal)) {
        const claveFase = faseActualGlobal.startsWith('fase') ? faseActualGlobal : `fase${faseActualGlobal}`;
        const datosEquipo = rotaciones[idEquipo] || rotaciones["verde"];
        
        if (datosEquipo) {
            const actividadAsignada = datosEquipo[claveFase];
            
            if (actividadAsignada === 3) {
                const contMisiones = document.getElementById('contenedor-misiones');
                if (contMisiones && datosEquipo.misiones) {
                    contMisiones.innerHTML = datosEquipo.misiones.map((m, i) => `
                        <div style="background: rgba(0,0,0,0.4); padding: 12px; border-radius: 8px; border-left: 4px solid #ff007f;">
                            <strong style="color: #ff99cc; display: block; margin-bottom: 5px; text-align: center;">OPCIÓN ${i + 1}:</strong>
                            <span style="color: #ffffff; font-size: 1.1rem;display: block; text-align: center; text-transform: uppercase;">${m}</span>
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

// 7. LÓGICA DE ESTACIÓN 1 (DECODIFICADOR CON COLORES)
const diccionarios = {
    verde: {
        real: {
            "1-5-8-9": "EL COHETE VUELA MUY ALTO 🚀",
            "3-7-1-5": "MARTE ES UN PLANETA ROJO 🚜",
            "5-9-3-7": "EL TRANSBORDADOR VIAJA AL ESPACIO 🛸",
            "7-1-5-9": "EL SATÉLITE DA VUELTAS LA TIERRA 🛰️",
            "9-3-7-1": "LA CÁPSULA CAYÓ EN EL AGUA 🌊"
        },
        ia: {
            "2-6-10-4": "LOS AUTOS NO VUELAN EN SATURNO 🚗",
            "4-8-2-6": "EL TREN NO VIAJA A LA LUNA 🚂",
            "6-10-4-8": "EL CAMIÓN DE HELADOS NO ES DE CRISTAL 🍦",
            "8-2-6-10": "LOS PIRATAS NO NAVEGAN EN EL ESPACIO 🏴‍☠️",
            "10-4-8-2": "LA BICICLETA NO TIENE COHETES 🚲"
        }
    },
    azul: {
        real: {
            "1-7-3-9": "EL ROBOT TRABAJA EN LA MESA 🤖",
            "3-9-5-1": "EL BRAZO ROBÓTICO ARREGLA LA NAVE 🦾",
            "5-1-7-3": "EL ASTRONAUTA USA TRAJE BLANCO 🧑‍🚀",
            "7-3-9-5": "LA BOTA PISÓ LA LUNA 👣",
            "9-5-1-7": "EL PANEL SOLAR TOMA LUZ DEL SOL ☀️"
        },
        ia: {
            "2-8-4-10": "EL ROBOT NO ES DE GELATINA 🍮",
            "4-10-6-2": "LAS CASAS NO SON HAMBURGUESAS 🍔",
            "6-2-8-4": "EL SOL NO TIENE CARITA ☀️",
            "8-4-10-6": "LA BASE NO ES DE CHOCOLATE 🍫",
            "10-6-2-8": "EL ALIEN NO TOCA LA GUITARRA 🎸"
        }
    },
    fucsia: {
        real: {
            "1-3-8-10": "LAIKA VIAJÓ AL ESPACIO 🐶",
            "1-5-7-9": "LAS PLANTAS CRECEN EN LA NAVE 🌱",
            "5-7-9-1": "EL PEZ NADA EN EL ESPACIO 🐟",
            "3-5-8-10": "EL MONO USÓ UN CASCO 🐒",
            "7-9-1-3": "EL MUSGO VIVE EN LA NAVE 🌿"
        },
        ia: {
            "2-4-6-8": "EL GATO NO TIENE ALAS 🐱",
            "4-6-8-10": "LOS CARAMELOS NO CRECEN EN PLANTAS 🍬",
            "6-8-10-2": "EL DINOSAURIO NO VIVE EN LA LUNA 🦖",
            "8-10-2-4": "EL UNICORNIO ES UN DIBUJO 🦄",
            "10-2-4-6": "EL ÁRBOL NO ES DE QUESO 🧀"
        }
    }
};

// Mapeo de IDs a los colores hexadecimales para los indicadores
const mapColores = {
    "1": "#FFD700", "2": "#800080", "3": "#8B4513", "4": "#000000",
    "5": "#FFFFFF", "6": "#FFA500", "7": "#00BFFF", "8": "#FF0000",
    "9": "#0000FF", "10": "#008000"
};

let secuenciaActual = [];
let frasesEncontradas = new Set();
let currentEquipoData = diccionarios[idEquipo] || diccionarios["verde"];

// Escucha los clicks en los botones de colores
document.querySelectorAll('.btn-color').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // MODIFICACIÓN ACÁ: Si ya había 4 colores ingresados, borramos todo
        // para que puedan ingresar el primer color del nuevo intento.
        if(secuenciaActual.length === 4) {
            secuenciaActual = [];
            const msj = document.getElementById('mensaje-feedback');
            if (frasesEncontradas.size !== 5) {
                msj.innerText = "";
            }
        }

        if(secuenciaActual.length < 4) {
            const colorId = e.target.getAttribute('data-color');
            secuenciaActual.push(colorId);
            actualizarIndicadores();
            
            if(secuenciaActual.length === 4) {
                verificarSecuencia();
            }
        }
    });
});

function actualizarIndicadores() {
    const circulos = document.querySelectorAll('.circulo');
    circulos.forEach((circ, index) => {
        if(index < secuenciaActual.length) {
            circ.style.backgroundColor = mapColores[secuenciaActual[index]];
            circ.style.border = "2px solid #fff";
        } else {
            circ.style.backgroundColor = "transparent";
            circ.style.border = "2px dashed #00f3ff";
        }
    });
}

function verificarSecuencia() {
    const key = secuenciaActual.join('-');
    const msj = document.getElementById('mensaje-feedback');
    
    if(currentEquipoData.real[key]) {
        if(!frasesEncontradas.has(key)) {
            frasesEncontradas.add(key);
            revelarFrase(currentEquipoData.real[key]);
            msj.style.color = "#00ff66";
            msj.innerText = "¡FRASE REAL ENCONTRADA!";
            
            // Si encontró las 5, completa la fase
            if(frasesEncontradas.size === 5) {
                document.getElementById('resultado-secreto').style.color = "#00ff66";
                document.getElementById('resultado-secreto').innerText = "¡EXCELENTE! DESCIFRARON TODAS LAS PALABRAS.";
                marcarFaseCompletada();
            }
        } else {
            msj.style.color = "#ffff00";
            msj.innerText = "YA ENCONTRARON ESTA FRASE. ¡BUSQUEN OTRA!";
        }
    } else if(currentEquipoData.ia[key]) {
        msj.style.color = "#ff007f";
        msj.innerText = "¡CUIDADO! " + currentEquipoData.ia[key] + " (ES MENTIRA DE LA IA 🤖)";
    } else {
        msj.style.color = "#ff3355";
        msj.innerText = "CÓDIGO INCORRECTO. INTENTEN DE NUEVO.";
    }
    
    // Eliminamos el setTimeOut por completo.
    // El estado (los circulitos pintados y el texto) queda visible infinitamente.
    // Solo se borra cuando tocan un botón de nuevo.
}

function revelarFrase(texto) {
    const index = frasesEncontradas.size - 1;
    const slot = document.getElementById('slot-' + index);
    if(slot) {
        slot.innerText = (index + 1) + ". " + texto;
        slot.classList.add('revelada');
    }
}

// 8. Event Listener para Estación 2
document.addEventListener('click', (e) => {
    // Verificación Estación 2 (Ruta IKO A->B->C)
    if (e.target && e.target.id === 'btn-bailar') {
        const resultadoP2 = document.getElementById('resultado-bailar');
        const inputBailar = document.getElementById('input-bailar').value.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",", "");
        
        if (inputBailar === "BAILAR" || inputBailar === "IKO2040" || inputBailar === "ABC") {
            resultadoP2.style.color = "#00ff66";
            resultadoP2.innerText = "¡INCREÍBLE! EL ROBOT IKO LLEGÓ A LA META.";
            marcarFaseCompletada();
        } else {
            resultadoP2.style.color = "#ff3355";
            resultadoP2.innerText = "CÓDIGO INCORRECTO. ¡ASEGÚRENSE DE ESQUIVAR LOS OBSTÁCULOS!";
        }
    }
});