export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCazXI4Kyqh4dgligm2MDNOom6BHlsB0hU",
  authDomain: "findeanio.firebaseapp.com",
  databaseURL: "https://findeanio-default-rtdb.firebaseio.com",
  projectId: "findeanio",
  storageBucket: "findeanio.firebasestorage.app",
  messagingSenderId: "690442105910",
  appId: "1:690442105910:web:a99da7c38441b75d60d497"
};

export const CHANNEL_PATH = "acto_viernes/estado";
export const FADE_DURATION_MS = 450;

export const SCENES = [
  // 0 · Introducción
  // 0 · Introducción
  {
    id: "intro",
    label: "Introducción",
    group: "intro",
    type: "photo_video_loop",
    startImage: "videos/nash.png",
    videoSrc: "videos/nashAaulas.mp4",
    endLoopVideo: "videos/aula.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 1 · Bichos (Bucle)
  {
    id: "loop-bichos",
    label: "Bichos",
    group: "loop",
    type: "video",
    src: "videos/bichos.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 2 · Comando: Hoja (Bichos)
  {
    id: "cmd-hoja",
    label: "Hoja",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/0.jpg",
    videoSrc: "videos/comando/rama.mp4",
    endImage: "videos/comando/1.png",

    loop: false,
    freezeAtEnd: true
  },

  // 3 · Duendes (Bucle)
  {
    id: "loop-duendes",
    label: "Duendes",
    group: "loop",
    type: "video",
    src: "videos/duendes.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 4 · Comando: gorro (Duendes)
  {
    id: "cmd-gorro",
    label: "gorro",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/1.png",
    videoSrc: "videos/comando/gorro.mp4",
    endImage: "videos/comando/gorro.jpg",
    loop: false,
    freezeAtEnd: false
  },

  // 5 · PicaPiedras (Bucle)
  {
    id: "loop-picapiedras",
    label: "PicaPiedras",
    group: "loop",
    type: "video",
    src: "videos/picapiedras.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 6 · Comando: hueso (Picapiedras)
  {
    id: "cmd-hueso",
    label: "hueso",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/gorro.jpg",
    videoSrc: "videos/comando/hueso.mp4",
    endImage: "videos/comando/hueso.jpg",
    loop: false,
    freezeAtEnd: false
  },

  // 7 · Piratas (Bucle)
  {
    id: "loop-piratas",
    label: "Piratas",
    group: "loop",
    type: "sequence",
    items: [
      "videos/Piratas/Video2.mp4",
      "videos/Piratas/Video1.mp4",
      "videos/Piratas/Video3.mp4",
      "videos/Piratas/Video1.mp4",
      "videos/Piratas/Video4.mp4",
      "videos/Piratas/Video1.mp4"



    ],
    loop: true,
    freezeAtEnd: false
  },

  // 8 · Comando: espada (Piratas)
  {
    id: "cmd-espada",
    label: "espada",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/hueso.jpg",
    videoSrc: "videos/comando/espada.mp4",
    endImage: "videos/comando/espada.jpg",
    loop: false,
    freezeAtEnd: false
  },

  // 9 · Científicos (Bucle)
  {
    id: "loop-cientificos",
    label: "Científicos",
    group: "loop",
    type: "video",
    src: "videos/cientificos.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 10 · Comando: tubo de ensayo (Científicos)
  {
    id: "cmd-tubo",
    label: "tubo de ensayo",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/espada.jpg",
    videoSrc: "videos/comando/tubo.mp4",
    endImage: "videos/comando/tubo.jpg",
    loop: false,
    freezeAtEnd: false
  },

  // 11 · Cazafantasmas (Bucle)
  {
    id: "loop-cazafantasmas",
    label: "Cazafantasmas",
    group: "loop",
    type: "video",
    src: "videos/caza.mp4",
    loop: true,
    freezeAtEnd: false
  },

  // 12 · Comando: fantasma (Cazafantasmas)
  {
    id: "cmd-fantasma",
    label: "fantasma",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/tubo.jpg",
    videoSrc: "videos/comando/fantasma.mp4",
    endImage: "videos/comando/fantasma.jpg",
    loop: false,
    freezeAtEnd: false
  },

  // 13 · Investigadores (Al final)
  {
    id: "loop-investigadores",
    label: "Investigadores",
    group: "loop",
    type: "video",
    src: "videos/investigadores.mp4",
    loop: true,
    freezeAtEnd: true
  },
  {
    id: "cmd-investigadores",
    label: "investigadores/fin",
    group: "noloop",
    type: "photo_video_photo",
    startImage: "videos/comando/fantasma.jpg",
    videoSrc: "videos/comando/negro.mp4",
    endImage: "videos/comando/negro.jpg",
    loop: false,
    freezeAtEnd: false
  }
];