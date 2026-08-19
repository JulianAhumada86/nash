// 1. Importaciones de Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// 2. Tu configuración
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

// 3. Inicializamos DB
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 4. Capturamos qué equipo es desde la URL (ej: equipo.html?id=verde)
const params = new URLSearchParams(window.location.search);
const idEquipo = params.get('id') || "verde"; // Si no hay parámetro, asume que es el verde

// Estilizamos el nombre del equipo para la pantalla del celular/tablet
document.getElementById('nombre-equipo').innerText = `Agentes Equipo: ${idEquipo.toUpperCase()}`;

// 5. Matriz de rotación actualizada con los colores de los equipos
const rotaciones = {
    "verde":    { "fase1": 1, "fase2": 2, "fase3": 3, "mision":"Patear un penal" }, 
    "amarillo": { "fase1": 2, "fase2": 3, "fase3": 1, "mision":"Ordenar la mochila" }, 
    "rojo":     { "fase1": 3, "fase2": 1, "fase3": 2, "mision":"Cambiar foco de luz"}  
};

// 6. Escuchamos la "Fase Global" que manda el Admin
const referenciaGlobal = ref(db, `kermesse/estadoGlobal/faseActual`);

onValue(referenciaGlobal, (snapshot) => {
    const faseGlobal = snapshot.val();
    
    // Si la base de datos está vacía, no hacemos nada
    if (!faseGlobal) return; 
    
    const divEspera = document.getElementById('mensaje-espera');
    const divsActividades = {
        1: document.getElementById('actividad-1'),
        2: document.getElementById('actividad-2'),
        3: document.getElementById('actividad-3')
    };

    // Apagamos todo primero (reseteo visual)
    divEspera.style.display = 'none';
    Object.values(divsActividades).forEach(div => div.style.display = 'none');

    // Lógica para mostrar la actividad o mensaje correcto
    if (faseGlobal === 'intro' || faseGlobal === 'final') {
        divEspera.style.display = 'block';
        divEspera.innerHTML = faseGlobal === 'intro' 
            ? "<h2>¡Prepárense Agentes!</h2><p>Miren la pantalla principal del Colegio Nash.</p>"
            : "<h2>¡Misión Cumplida!</h2><p>Vuelvan a la base central con sus robots.</p>";
            
    } else if (['fase1', 'fase2', 'fase3'].includes(faseGlobal)) {
        
        // Buscamos qué estación le toca a ESTE color de equipo en ESTA fase
        const actividadAsignada = rotaciones[idEquipo]?.[faseGlobal];
        document.getElementById('tarea-equipo').innerText= rotaciones[idEquipo].mision
        if (actividadAsignada && divsActividades[actividadAsignada]) {
            divsActividades[actividadAsignada].style.display = 'block';
        }
    }
});






    var MENSAJE_SECRETO_CORRECTO;
if (idEquipo ==="verde"){
   MENSAJE_SECRETO_CORRECTO = "La computadora calcula muy rápido, pero las ideas mágicas y divertidas solo salen de la imaginación de los chicos del Nash"
}else if(idEquipo === "rojo"){
   MENSAJE_SECRETO_CORRECTO = "Una máquina puede copiar un dibujo, pero inventar cosas nuevas con una sonrisa es un superpoder de la familia del Nash"

}else{
    MENSAJE_SECRETO_CORRECTO = "La inteligencia artificial es como un robot rápido, pero la verdadera creatividad la ponemos nosotros trabajando juntos en familia en el Nash"
}
// Escuchamos el clic del botón de verificación dentro de la Estación 1




document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'btn-verificar') {
        const inputVal = document.getElementById('input-mensaje-secreto').value.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",","");
        const resultadoP = document.getElementById('resultado-secreto');
        console.log(inputVal)
        MENSAJE_SECRETO_CORRECTO = MENSAJE_SECRETO_CORRECTO.trim().toUpperCase().replaceAll(/\s/g, "").replaceAll(".", "").replaceAll(",","")
        console.log(MENSAJE_SECRETO_CORRECTO)

        if (inputVal === MENSAJE_SECRETO_CORRECTO) {
            resultadoP.style.color = "#00ff66";
            resultadoP.innerText = "¡EXCELENTE! Mensaje correcto, la IA ha aprendido.";
        } else {
            resultadoP.style.color = "#ff3333";
            resultadoP.innerText = "Incorrecto. ¡Vuelvan a revisar el dorso de las fotos!";
        }
    }
})