###PARA COMPILAR####
###python -m PyInstaller --onefile --noconsole --name ActoServer --add-data "index1.html;." --add-data "index.html;." --add-data "control1.html;." --add-data "control.html;." --add-data "local_config.js;." --add-data "local_app.js;." --add-data "local_remote.js;." --add-data "style.css;." server.py###
###RECORDAR ACTUALIZAR LA CARPETA VIDEOS###
import json
import os
import sys
import threading
import tkinter as tk
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

HOST = "0.0.0.0"
PORT = 8080

# Estado en memoria (RAM) para los canales locales
STATE_LOCK = threading.Lock()
ESTADOS_RAM = {
    "canal1": {"sceneIndex": 0, "sceneId": "intro", "action": "enter", "ts": 0},
    "canal2": {"sceneIndex": 0, "sceneId": "intro", "action": "enter", "ts": 0},
}


def get_resource_dir() -> str:
    # Archivos embebidos dentro del .exe (HTML, JS, CSS)
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


def get_external_dir() -> str:
    # Carpeta donde vive el .exe o server.py (donde queda la carpeta "videos")
    if getattr(sys, "frozen", False):
        return os.path.dirname(sys.executable)
    return os.path.dirname(os.path.abspath(__file__))


class ActoHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, resource_dir: str, external_dir: str, **kwargs):
        self.resource_dir = resource_dir
        self.external_dir = external_dir
        super().__init__(*args, directory=resource_dir, **kwargs)

    def translate_path(self, path: str) -> str:
        parsed_path = urlparse(path).path
        rel = parsed_path.lstrip("/")
        if rel == "videos" or rel.startswith("videos/"):
            return os.path.join(self.external_dir, rel)
        return os.path.join(self.resource_dir, rel)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass

    def handle(self):
        try:
            super().handle()
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass

    def _send_json(self, payload: dict, status: int = 200):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _parse_canal(self, path: str):
        parts = [p for p in path.split("/") if p]
        if len(parts) == 3 and parts[0] == "api" and parts[1] == "estado":
            canal = parts[2]
            if canal in ESTADOS_RAM:
                return canal
        return None

    def do_GET(self):
        parsed = urlparse(self.path)
        canal = self._parse_canal(parsed.path)
        if canal:
            with STATE_LOCK:
                self._send_json(ESTADOS_RAM[canal], 200)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        canal = self._parse_canal(parsed.path)
        if not canal:
            self._send_json({"error": "Canal no encontrado"}, 404)
            return

        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"

        try:
            data = json.loads(body.decode("utf-8"))
        except Exception:
            self._send_json({"error": "JSON inválido"}, 400)
            return

        with STATE_LOCK:
            actual = ESTADOS_RAM[canal]
            ESTADOS_RAM[canal] = {
                "sceneIndex": int(data.get("sceneIndex", actual["sceneIndex"])),
                "sceneId": str(data.get("sceneId", actual["sceneId"])),
                "action": str(data.get("action", "enter")),
                "ts": int(data.get("ts", 0)),
            }
            estado_actualizado = dict(ESTADOS_RAM[canal])

        self._send_json(estado_actualizado, 200)

    def log_message(self, format, *args):
        pass


def start_http_server(resource_dir: str, external_dir: str) -> ThreadingHTTPServer:
    handler = partial(ActoHandler, resource_dir=resource_dir, external_dir=external_dir)
    server = ThreadingHTTPServer((HOST, PORT), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


def abrir_url(ruta_relativa: str):
    if(ruta_relativa[0]=="h"):
         webbrowser.open(ruta_relativa)
    else:
        webbrowser.open(f"http://localhost:{PORT}/{ruta_relativa.lstrip('/')}")
    


def abrir_ventana(server: ThreadingHTTPServer):
    root = tk.Tk()
    root.title("Acto · Servidor Local")
    root.geometry("360x280")
    root.resizable(False, False)
    root.configure(bg="#111318")

    titulo = tk.Label(
        root,
        text="Servidor Local Activo",
        font=("Segoe UI", 14, "bold"),
        fg="#f4f4f5",
        bg="#111318",
    )
    titulo.pack(pady=(18, 2))

    sub = tk.Label(
        root,
        text=f"Puerto {PORT} · Estado en RAM",
        font=("Segoe UI", 10),
        fg="#9ca3af",
        bg="#111318",
    )
    sub.pack(pady=(0, 14))

    btns_frame = tk.Frame(root, bg="#111318")
    btns_frame.pack(fill="both", expand=True, padx=24)

    botones = [
        ("Pantalla 1", "index1.html", "#2563eb"),
        ("Control 1", "control1.html", "#1f2937"),
        ("Pantalla 2", "https://nashferiadeciencias.com/FinA%C3%B1o/index.html", "#2563eb"),
        ("Control 2", "https://nashferiadeciencias.com/FinA%C3%B1o/control.html", "#1f2937"),
    ]

    for texto, archivo, color in botones:
        b = tk.Button(
            btns_frame,
            text=texto,
            font=("Segoe UI", 11, "bold"),
            fg="#ffffff",
            bg=color,
            activebackground="#374151",
            activeforeground="#ffffff",
            relief="flat",
            bd=0,
            pady=8,
            cursor="hand2",
            command=lambda a=archivo: abrir_url(a),
        )
        b.pack(fill="x", pady=4)

    def al_cerrar():
        server.shutdown()
        server.server_close()
        root.destroy()

    root.protocol("WM_DELETE_WINDOW", al_cerrar)
    root.mainloop()


def main():
    resource_dir = get_resource_dir()
    external_dir = get_external_dir()
    os.chdir(external_dir)
    server = start_http_server(resource_dir, external_dir)
    abrir_ventana(server)


if __name__ == "__main__":
    main()