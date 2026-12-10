"""D07 Windows launcher: six verified test files, loopback, separate Chrome profile."""
import functools
import hashlib
import http.server
import json
import os
from pathlib import Path
import subprocess
import tempfile

FILES = {
    "laboratorio-d07.html": "d347eda8720d0435ffc1ac3da68fc6a5eb9b2b77",
    "interfaz-experimental-d07.js": "998d092ac07b54fbae07730728c425c1322f6051",
    "respaldo-experimental-d07.js": "67d3b8398a724dcb16afd4a2a272c92dc9c1fa02",
    "prototipo-browser.js": "bdb066ec2afcd98a65e572eb5f424949679f8b8e",
    "migracion-experimental-d03.js": "2e480a63e60614c8616fee6294d4ecd84b84d421",
    "custodia-experimental-d04.js": "5303741ae0096230cc5514f6303196dad05bb792",
}
PORT = 18767

def main():
    if os.name != "nt":
        raise SystemExit("Este lanzador está destinado a Windows.")
    src = Path(__file__).resolve().parent
    verified = {}
    for filename, expected in FILES.items():
        data = (src / filename).read_bytes()
        blob = hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()
        if blob != expected:
            raise SystemExit(f"Archivo distinto del candidato D07: {filename}. No se inicia.")
        verified[filename] = data
    local = Path(os.environ["LOCALAPPDATA"]).resolve()
    candidates = [local / "Google/Chrome/Application/chrome.exe"]
    for key in ("PROGRAMFILES", "PROGRAMFILES(X86)"):
        if os.environ.get(key):
            candidates.append(Path(os.environ[key]) / "Google/Chrome/Application/chrome.exe")
    chrome = next((p for p in candidates if p.is_file()), None)
    if chrome is None:
        raise SystemExit("No se encontró Chrome. No se abre el perfil habitual.")
    workspace = local / "ParroDoc-Pruebas-D07"
    marker = workspace / "d07-workspace.json"
    profile = workspace / "perfil-chrome"
    expected_marker = {"scope": "D07 fictitious only", "port": PORT}
    if workspace.exists():
        if workspace.resolve() != workspace or not marker.is_file() or json.loads(marker.read_text(encoding="utf-8")) != expected_marker:
            raise SystemExit("Carpeta D07 existente sin marcador válido; no se modifica.")
    else:
        workspace.mkdir()
        marker.write_text(json.dumps(expected_marker), encoding="utf-8")
    if profile.exists() and (not profile.is_dir() or profile.resolve() != profile):
        raise SystemExit("Perfil D07 inesperado; no se abre.")
    profile.mkdir(exist_ok=True)
    # Only the six verified test resources are served. No repo, backups or profile.
    with tempfile.TemporaryDirectory(prefix="parrodoc-d07-site-") as temp:
        root = Path(temp)
        for filename, data in verified.items():
            (root / filename).write_bytes(data)
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
        try:
            server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
        except OSError:
            raise SystemExit("Puerto D07 ocupado. Cierra únicamente el servidor D07 anterior; no se usa otro origen.")
        with server:
            url = f"http://127.0.0.1:{PORT}/laboratorio-d07.html"
            subprocess.Popen([str(chrome), f"--user-data-dir={profile}", "--no-first-run", "--no-default-browser-check", url])
            print("D07 local, SOLO datos ficticios:", url, flush=True)
            print("Perfil de ensayo:", profile, flush=True)
            print("Conserva esta ventana abierta. Para detener el servidor: Ctrl+C.", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
    print("Servidor detenido. Perfil y respaldos conservados.")

if __name__ == "__main__":
    main()
