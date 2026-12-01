/* ==========================================================================
   1. CONFIGURACIÓN DEL SERVIDOR (EDITA AQUÍ TUS RUTAS DE VIDEO)
   ==========================================================================
   Sube estos archivos junto con una carpeta "videos/" a tu servidor
   (Nginx, Apache, Vercel, etc.) y define aquí las rutas relativas o URLs.
*/
const VIDEOS_SERVIDOR = [
    {
        titulo: "Fondo Principal 16:9",
        ruta: "videos/fondo1.mp4"
    },
    {
        titulo: "Escena Ambiental 2",
        ruta: "videos/fondo2.mp4"
    },
    {
        titulo: "Escena Ambiental 3",
        ruta: "videos/fondo3.mp4"
    }
];

// Opciones iniciales predeterminadas
const CONFIG_INICIAL = {
    iniciarMuteado: true,         // Recomendado: true para cumplir políticas de autoplay
    bucleIndividual: true,        // true: repite 1 video | false: rota toda la lista
    pausarAlSalirDeF11: true,     // true: pausa el video al salir de pantalla completa
    tiempoOcultarCursorMs: 1000   // Tiempo en ms para ocultar el cursor tras mover el mouse
};

// Video demo 16:9 de respaldo (solo se usa si los archivos locales en videos/ aún no existen)
const VIDEO_DEMO_RESPALDO = {
    titulo: "Demo 16:9 de Respaldo (Sube tus MP4 a /videos/)",
    ruta: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    esDemo: true
};

/* ==========================================================================
   2. REFERENCIAS DEL DOM Y ESTADO DE LA APLICACIÓN
   ========================================================================== */
const videoEl = document.getElementById("bg-video");
const setupOverlay = document.getElementById("setup-overlay");
const floatingHud = document.getElementById("floating-hud");
const screenBadge = document.getElementById("screen-badge");
const playlistEl = document.getElementById("playlist");
const toastEl = document.getElementById("toast");

// Estado del servidor
const serverStatusBox = document.getElementById("server-status");
const statusTitleEl = document.getElementById("status-title");
const statusDescEl = document.getElementById("status-desc");

// Botones del panel
const btnMute = document.getElementById("btn-mute");
const btnLoop = document.getElementById("btn-loop");
const btnAutopause = document.getElementById("btn-autopause");
const btnEnterFs = document.getElementById("btn-enter-fs");
const btnPreviewWindow = document.getElementById("btn-preview-window");

// Controles del HUD
const hudPrev = document.getElementById("hud-prev");
const hudPlay = document.getElementById("hud-play");
const hudNext = document.getElementById("hud-next");
const hudTitle = document.getElementById("hud-title");
const hudMute = document.getElementById("hud-mute");
const hudMenu = document.getElementById("hud-menu");
const hudFs = document.getElementById("hud-fs");

// Iconos SVG reutilizables
const ICONS = {
    play: `<svg class="icon" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    pause: `<svg class="icon" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    volumeX: `<svg class="icon" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    volume2: `<svg class="icon" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
    repeat1: `<svg class="icon" viewBox="0 0 24 24"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>`,
    repeat: `<svg class="icon" viewBox="0 0 24 24"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    power: `<svg class="icon" viewBox="0 0 24 24"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`
};

// Variables de estado
let listaActiva = [...VIDEOS_SERVIDOR];
let indiceActual = 0;
let estaMuteado = CONFIG_INICIAL.iniciarMuteado;
let bucleIndividual = CONFIG_INICIAL.bucleIndividual;
let pausarAlSalirDeF11 = CONFIG_INICIAL.pausarAlSalirDeF11;
let enPantallaCompleta = false;
let usandoRespaldo = false;
let timerInactividad = null;
let timerToast = null;

/* ==========================================================================
   3. NOTIFICACIONES Y ACTUALIZACIÓN DE INTERFAZ
   ========================================================================== */
function mostrarToast(mensaje) {
    clearTimeout(timerToast);
    toastEl.textContent = mensaje;
    toastEl.classList.add("show");
    timerToast = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2200);
}

function setEstadoServidor(tipo, titulo, descripcion) {
    serverStatusBox.className = `status-box ${tipo}`;
    statusTitleEl.textContent = titulo;
    statusDescEl.textContent = descripcion;
}

function renderizarLista() {
    playlistEl.innerHTML = "";
    listaActiva.forEach((video, idx) => {
        const li = document.createElement("li");
        li.className = `playlist-item ${idx === indiceActual ? "active" : ""}`;
        li.innerHTML = `
            <div class="playlist-item-left">
                <span>${idx === indiceActual ? "▶" : "•"}</span>
                <span class="playlist-item-name">${video.titulo}</span>
            </div>
            <span class="playlist-item-path">${video.esDemo ? "respaldo" : video.ruta}</span>
        `;
        li.addEventListener("click", () => {
            cargarVideo(idx, !setupOverlay.classList.contains("ui-hidden") ? false : true);
            mostrarToast(`Seleccionado: ${video.titulo}`);
        });
        playlistEl.appendChild(li);
    });
}

function actualizarUIControles() {
    // Audio
    videoEl.muted = estaMuteado;
    document.getElementById("icon-mute").innerHTML = estaMuteado ? ICONS.volumeX : ICONS.volume2;
    document.getElementById("label-mute").textContent = estaMuteado ? "Silenciado" : "Con Audio";
    document.getElementById("sub-mute").textContent = estaMuteado ? "Autoplay seguro" : "Sonido activo";
    document.getElementById("hud-mute-icon").innerHTML = estaMuteado ? ICONS.volumeX : ICONS.volume2;

    // Bucle
    document.getElementById("icon-loop").innerHTML = bucleIndividual ? ICONS.repeat1 : ICONS.repeat;
    document.getElementById("label-loop").textContent = bucleIndividual ? "Bucle Único" : "Playlist";
    document.getElementById("sub-loop").textContent = bucleIndividual ? "Repite 1 video" : "Rota todos";

    // Auto-pausa al salir de F11
    document.getElementById("icon-autopause").innerHTML = ICONS.power;
    document.getElementById("sub-autopause").textContent = `Al dejar F11: ${pausarAlSalirDeF11 ? "Sí" : "No"}`;

    // Play/Pause HUD
    document.getElementById("hud-play-icon").innerHTML = videoEl.paused ? ICONS.play : ICONS.pause;
}

/* ==========================================================================
   4. CARGA Y REPRODUCCIÓN DE VIDEOS DEL SERVIDOR
   ========================================================================== */
function cargarVideo(indice, autoReproducir = false) {
    if (!listaActiva.length) return;
    indiceActual = (indice + listaActiva.length) % listaActiva.length;
    const item = listaActiva[indiceActual];

    videoEl.src = item.ruta;
    videoEl.load();
    hudTitle.textContent = item.titulo;
    renderizarLista();

    if (!item.esDemo) {
        setEstadoServidor("ok", "Cargando desde el servidor...", `Ruta activa: ${item.ruta}`);
    }

    if (autoReproducir) {
        reproducirVideo();
    }
}

function reproducirVideo() {
    const promesa = videoEl.play();
    if (promesa !== undefined) {
        promesa.then(() => {
            actualizarUIControles();
        }).catch(() => {
            // Si el navegador bloquea autoplay con sonido, silenciar automáticamente y reproducir
            if (!videoEl.muted) {
                estaMuteado = true;
                videoEl.muted = true;
                actualizarUIControles();
                videoEl.play().then(actualizarUIControles);
                mostrarToast("Audio silenciado por política del navegador");
            }
        });
    }
}

function pausarVideo() {
    videoEl.pause();
    actualizarUIControles();
}

function alternarPlayPause() {
    if (videoEl.paused) {
        reproducirVideo();
        mostrarToast("Reproduciendo");
    } else {
        pausarVideo();
        mostrarToast("Pausado");
    }
}

function siguienteVideo() {
    if (listaActiva.length <= 1) {
        videoEl.currentTime = 0;
        reproducirVideo();
        return;
    }
    cargarVideo(indiceActual + 1, true);
    mostrarToast(`Siguiente: ${listaActiva[indiceActual].titulo}`);
}

function anteriorVideo() {
    if (listaActiva.length <= 1) {
        videoEl.currentTime = 0;
        reproducirVideo();
        return;
    }
    cargarVideo(indiceActual - 1, true);
    mostrarToast(`Anterior: ${listaActiva[indiceActual].titulo}`);
}

// Evento: el archivo del servidor cargó sus metadatos correctamente
videoEl.addEventListener("loadeddata", () => {
    const item = listaActiva[indiceActual];
    if (item && !item.esDemo) {
        setEstadoServidor(
            "ok",
            "Archivo del servidor listo",
            `Cargado correctamente: ${item.ruta} (${videoEl.videoWidth}x${videoEl.videoHeight})`
        );
    }
});

// Evento: error al cargar el archivo (ej. previsualización local sin carpeta /videos/)
videoEl.addEventListener("error", () => {
    const itemFallido = listaActiva[indiceActual];
    if (!usandoRespaldo) {
        usandoRespaldo = true;
        listaActiva = [VIDEO_DEMO_RESPALDO];
        indiceActual = 0;
        setEstadoServidor(
            "warn",
            "Archivo no encontrado en el servidor (Modo Demo activo)",
            `No se encontró "${itemFallido?.ruta}". Sube tus MP4 a la carpeta "videos/" del servidor. Cargando demo 16:9 de respaldo.`
        );
        cargarVideo(0, enPantallaCompleta);
    } else {
        setEstadoServidor(
            "err",
            "No se pudo cargar ningún video",
            "Verifica tu conexión o las rutas configuradas en VIDEOS_SERVIDOR."
        );
    }
});

// Evento: al terminar el video actual (Bucle único vs Playlist)
videoEl.addEventListener("ended", () => {
    if (bucleIndividual || listaActiva.length === 1) {
        videoEl.currentTime = 0;
        reproducirVideo();
    } else {
        siguienteVideo();
    }
});

/* ==========================================================================
   5. DETECCIÓN INTELIGENTE DE F11 Y FULLSCREEN API
   ========================================================================== */
function verificarPantallaCompleta() {
    const apiFs = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
    );

    // Detección de F11 comparando dimensiones de viewport vs pantalla física
    const f11Fs =
        Math.abs(window.innerHeight - screen.height) <= 5 &&
        Math.abs(window.innerWidth - screen.width) <= 5;

    const estadoActual = apiFs || f11Fs;

    if (estadoActual !== enPantallaCompleta) {
        enPantallaCompleta = estadoActual;
        manejarCambioPantallaCompleta(enPantallaCompleta);
    }
}

function manejarCambioPantallaCompleta(activo) {
    if (activo) {
        screenBadge.textContent = "Pantalla Completa";
        screenBadge.classList.add("active");

        // Ocultar interfaz al instante e iniciar reproducción
        setupOverlay.classList.add("ui-hidden");
        floatingHud.classList.add("ui-hidden");
        reproducirVideo();
        iniciarTemporizadorCursor();
    } else {
        screenBadge.textContent = "Modo Ventana";
        screenBadge.classList.remove("active");

        // Restaurar cursor y controles discretos
        clearTimeout(timerInactividad);
        document.body.classList.remove("hide-cursor");

        if (pausarAlSalirDeF11) {
            pausarVideo();
        }

        setupOverlay.classList.remove("ui-hidden");
        floatingHud.classList.add("ui-hidden");
    }
}

function activarFullscreenAPI() {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
        docEl.requestFullscreen().catch(() => {
            mostrarToast("Presiona F11 en tu teclado para pantalla completa");
        });
    } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
    }
    setupOverlay.classList.add("ui-hidden");
    reproducirVideo();
    iniciarTemporizadorCursor();
}

function salirFullscreenAPI() {
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    } else {
        mostrarToast("Presiona F11 para salir de pantalla completa");
    }
}

/* ==========================================================================
   6. GESTIÓN DE CURSOR E INACTIVIDAD (1 SEGUNDO)
   ========================================================================== */
function iniciarTemporizadorCursor() {
    clearTimeout(timerInactividad);
    timerInactividad = setTimeout(() => {
        if (setupOverlay.classList.contains("ui-hidden")) {
            floatingHud.classList.add("ui-hidden");
            document.body.classList.add("hide-cursor");
        }
    }, CONFIG_INICIAL.tiempoOcultarCursorMs);
}

window.addEventListener("mousemove", () => {
    if (setupOverlay.classList.contains("ui-hidden")) {
        document.body.classList.remove("hide-cursor");
        floatingHud.classList.remove("ui-hidden");
        iniciarTemporizadorCursor();
    }
});

/* ==========================================================================
   7. EVENTOS DE TECLADO Y CONTROLES
   ========================================================================== */
window.addEventListener("resize", verificarPantallaCompleta);
document.addEventListener("fullscreenchange", verificarPantallaCompleta);
document.addEventListener("webkitfullscreenchange", verificarPantallaCompleta);

window.addEventListener("keydown", (e) => {
    if (e.key === "F11") {
        setTimeout(verificarPantallaCompleta, 80);
        setTimeout(verificarPantallaCompleta, 300);
        return;
    }

    if (e.ctrlKey || e.altKey || e.metaKey) return;

    switch (e.code) {
        case "Space":
            e.preventDefault();
            alternarPlayPause();
            break;
        case "ArrowRight":
            e.preventDefault();
            siguienteVideo();
            break;
        case "ArrowLeft":
            e.preventDefault();
            anteriorVideo();
            break;
        case "KeyM":
            e.preventDefault();
            estaMuteado = !estaMuteado;
            actualizarUIControles();
            mostrarToast(estaMuteado ? "Audio silenciado" : "Audio activado");
            break;
    }
});

// Listeners de botones del panel
btnMute.addEventListener("click", () => {
    estaMuteado = !estaMuteado;
    actualizarUIControles();
});

btnLoop.addEventListener("click", () => {
    bucleIndividual = !bucleIndividual;
    actualizarUIControles();
});

btnAutopause.addEventListener("click", () => {
    pausarAlSalirDeF11 = !pausarAlSalirDeF11;
    actualizarUIControles();
});

btnEnterFs.addEventListener("click", activarFullscreenAPI);

btnPreviewWindow.addEventListener("click", () => {
    setupOverlay.classList.add("ui-hidden");
    floatingHud.classList.remove("ui-hidden");
    reproducirVideo();
    iniciarTemporizadorCursor();
});

// Listeners de botones del HUD flotante
hudPrev.addEventListener("click", anteriorVideo);
hudPlay.addEventListener("click", alternarPlayPause);
hudNext.addEventListener("click", siguienteVideo);
hudMute.addEventListener("click", () => {
    estaMuteado = !estaMuteado;
    actualizarUIControles();
});
hudMenu.addEventListener("click", () => {
    clearTimeout(timerInactividad);
    document.body.classList.remove("hide-cursor");
    floatingHud.classList.add("ui-hidden");
    setupOverlay.classList.remove("ui-hidden");
});
hudFs.addEventListener("click", () => {
    if (enPantallaCompleta) salirFullscreenAPI();
    else activarFullscreenAPI();
});

/* ==========================================================================
   8. INICIALIZACIÓN AL CARGAR LA PÁGINA
   ========================================================================== */
window.addEventListener("load", () => {
    actualizarUIControles();
    cargarVideo(0, false);
    verificarPantallaCompleta();
});