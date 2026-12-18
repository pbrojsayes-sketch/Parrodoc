"""E05 isolated Windows lab. No access to production browser data or directories."""
import hashlib
import http.server
import json
import os
from pathlib import Path
import subprocess
import sys

PORT = 18768
ROUTES = {
    "/e05/": ("laboratorio-e05.html", "text/html; charset=utf-8", "579b0394b1c82f3fa4580ae0d0935f7a76f8da5f0d67085dcfb70549b41021e3"),
    "/e05/nucleo-e05.js": ("nucleo-e05.js", "text/javascript; charset=utf-8", "5ae27d2be6b7fca4023d8480a118d90b33ec9707787eb77745ac3b8447c76b2b"),
    "/e05/interfaz-e05.js": ("interfaz-e05.js", "text/javascript; charset=utf-8", "760b8cb4d2fabc02c3bdd44e4d417eed8d26725893d52bf75251209e3c678202"),
    "/e05/laboratorio-e05.css": ("laboratorio-e05.css", "text/css; charset=utf-8", "00edfa484cefca923de2607a891e0f7214d52c41e3f16e314cff942b080907fa"),
}
CSP = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"


def verified_resources(source):
    result = {}
    for path, (filename, mime, expected) in ROUTES.items():
        data = (source / filename).read_bytes()
        if hashlib.sha256(data).hexdigest() != expected:
            raise SystemExit(f"Recurso E05 distinto del candidato: {filename}. No se inicia.")
        result[path] = (mime, data)
    return result


def make_server(resources, port=PORT):
    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            expected_host = f"127.0.0.1:{self.server.server_port}"
            if self.headers.get("Host") != expected_host or self.path not in resources:
                self.send_error(404)
                return
            mime, data = resources[self.path]
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Security-Policy", CSP)
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *_):
            pass

    return http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)


def main():
    resources = verified_resources(Path(__file__).resolve().parent)
    if sys.argv[1:] == ["--verify"]:
        print("E05: cuatro recursos verificados. No se abrió navegador ni perfil.")
        return
    if sys.argv[1:] or os.name != "nt":
        raise SystemExit("Uso: python lanzador-e05.py (Windows) o --verify.")
    local = Path(os.environ["LOCALAPPDATA"]).resolve()
    candidates = [local / "Google/Chrome/Application/chrome.exe"]
    for key in ("PROGRAMFILES", "PROGRAMFILES(X86)"):
        if os.environ.get(key):
            candidates.append(Path(os.environ[key]) / "Google/Chrome/Application/chrome.exe")
    chrome = next((p for p in candidates if p.is_file()), None)
    if chrome is None:
        raise SystemExit("Chrome no encontrado. No se usa el perfil habitual.")
    workspace = local / "ParroDoc-Pruebas-E05"
    marker = workspace / "e05-workspace.json"
    profile = workspace / "perfil-chrome"
    expected = {"scope": "E05 fixed fictional only", "port": PORT}
    if workspace.exists():
        if not workspace.is_dir() or workspace.resolve() != workspace or not marker.is_file() or marker.resolve() != marker or json.loads(marker.read_text(encoding="utf-8")) != expected:
            raise SystemExit("Carpeta existente sin marcador E05 válido. No se modifica.")
    else:
        workspace.mkdir()
        marker.write_text(json.dumps(expected), encoding="utf-8")
    if profile.exists() and (not profile.is_dir() or profile.resolve() != profile):
        raise SystemExit("Perfil no válido. No se abre.")
    profile.mkdir(exist_ok=True)
    try:
        server = make_server(resources)
    except OSError:
        raise SystemExit("Puerto E05 ocupado. No se usa otro origen.")
    with server:
        url = f"http://127.0.0.1:{PORT}/e05/"
        subprocess.Popen([str(chrome), f"--user-data-dir={profile}", "--no-first-run",
                          "--no-default-browser-check", "--disable-background-networking", url])
        print("E05 local: SOLO datos y credenciales ficticios.", url, flush=True)
        print("Perfil de ensayo separado:", profile, flush=True)
        print("Mantén abierta esta ventana; Ctrl+C detiene el servidor. No elimina datos.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    print("Servidor detenido. Cierra la ventana de Chrome de prueba si sigue abierta.")


if __name__ == "__main__":
    main()
