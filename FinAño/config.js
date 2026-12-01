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
  // 1 · Introducción (por definir)
  { id: "intro", label: "01 · Introducción", group: "intro", type: null, src: "", loop: false, freezeAtEnd: false },

  // 2 · Bucle 1 -> 1) Bichos
  { id: "loop-1", label: "Bichos", group: "loop", type: "video", src: "videos/Bichos/todo.mp4", loop: true, freezeAtEnd: false },

  // 3 · No Bucle 1 (por definir)
  { id: "noloop-1", label: "03 · No Bucle 1", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 4 · Bucle 2 -> 2) Duendes (video1 -> video2 -> video1 -> video3 en bucle)
  {
    id: "loop-2",
    label: "Duendes",
    group: "loop",
    type: "sequence",
    items: [
      "videos/Duendes/video1.mp4",
      "videos/Duendes/video2.mp4",
      "videos/Duendes/video1.mp4",
      "videos/Duendes/video3.mp4"
    ],
    loop: true,
    freezeAtEnd: false
  },

  // 5 · No Bucle 2 (por definir)
  { id: "noloop-2", label: "05 · No Bucle 2", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 6 · Bucle 3 -> 3) Picapiedras (video1 -> video2 -> video3 -> video4 -> video5 en bucle)
  {
    id: "loop-3",
    label: "Picapiedras",
    group: "loop",
    type: "sequence",
    items: [
      "videos/Picapiedras/video1.mp4",
      "videos/Picapiedras/video2.mp4",
      "videos/Picapiedras/video3.mp4",
      "videos/Picapiedras/video4.mp4",
      "videos/Picapiedras/video5.mp4"
    ],
    loop: true,
    freezeAtEnd: false
  },

  // 7 · No Bucle 3 (por definir)
  { id: "noloop-3", label: "07 · No Bucle 3", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 8 · Bucle 4 -> 4) Piratas (video1 -> video2 -> video1 en bucle)
  {
    id: "loop-4",
    label: "Piratas",
    group: "loop",
    type: "sequence",
    items: [
      "videos/Piratas/video1.mp4",
      "videos/Piratas/video2.mp4",
      "videos/Piratas/video1.mp4"
    ],
    loop: true,
    freezeAtEnd: false
  },

  // 9 · No Bucle 4 (por definir)
  { id: "noloop-4", label: "09 · No Bucle 4", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 10 · Bucle 5 -> 5) Científicos (a configurar)
  { id: "loop-5", label: "Científicos", group: "loop", type: "video", src: "videos/cientificos/Cientificos.mp4", loop: true, freezeAtEnd: false },

  // 11 · No Bucle 5 (por definir)
  { id: "noloop-5", label: "11 · No Bucle 5", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 12 · Bucle 6 -> 6) Casa Fantasmas (a configurar)
  // 12 · Bucle 6 -> 6) Casa Fantasmas (video1 -> video2 -> video3 -> video1 -> video4 en bucle)
  {
    id: "loop-6",
    label: "Casa Fantasmas",
    group: "loop",
    type: "sequence",
    items: [
      "videos/Casa Fantasmas/video1.mp4",
      "videos/Casa Fantasmas/video2.mp4",
      "videos/Casa Fantasmas/video3.mp4",
      "videos/Casa Fantasmas/video1.mp4",
      "videos/Casa Fantasmas/video4.mp4"
    ],
    loop: true,
    freezeAtEnd: false
  },

  // 13 · No Bucle 6 (por definir)
  { id: "noloop-6", label: "13 · No Bucle 6", group: "noloop", type: null, src: "", loop: false, freezeAtEnd: true },

  // 14 · 
  { 
    id: "loop-7", 
    label: "investigadores", 
    group: "loop", 
    type: "sequence", 

    items: [
      "videos/Detectives/video1.mp4",
      "videos/Detectives/video1.mp4",
      "videos/Detectives/video2.mp4",
      "videos/Detectives/video1.mp4"
      
    ], 
    loop: false, 
    freezeAtEnd: false 
}
];