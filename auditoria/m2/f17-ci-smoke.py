"""Isolated CI smoke test for F17; not physical evidence."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from unittest.mock import patch

def load_driver():
    path = Path(__file__).with_name("f17-capacidad.py")
    spec = importlib.util.spec_from_file_location("f17_driver", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def rejected(fn, message):
    try:
        fn()
    except RuntimeError as exc:
        assert message in str(exc), str(exc)
    else:
        raise AssertionError("Guard accepted unexpected input: " + message)

def main():
    assert os.name == "nt" and os.environ.get("GITHUB_ACTIONS") == "true"
    driver = load_driver()
    # Test deterministic, distinct, small synthetic images.
    images = [driver.png(n) for n in range(1,101)]
    assert all(p[:8] == b"\x89PNG\r\n\x1a\n" for p in images)
    assert all(struct.unpack(">II", p[16:24]) == (320,240) for p in images)
    assert len({hashlib.sha256(p).hexdigest() for p in images}) == 100
    print("PASS: 100 distinct synthetic PNG fixtures", flush=True)
    with tempfile.TemporaryDirectory(prefix="parrodoc-f17-ci-") as tmp:
        root = Path(tmp)
        site, local = root/"site", root/"local"
        site.mkdir()
        local.mkdir()
        for name, digest in driver.BLOBS.items():
            payload = subprocess.check_output(["git","cat-file","blob","HEAD:"+name])
            assert driver.blob_hash(payload) == digest, name
            (site/name).write_bytes(payload)
        server = ThreadingHTTPServer(("127.0.0.1",18765),
                                     partial(SimpleHTTPRequestHandler,directory=str(site)))
        t = threading.Thread(target=server.serve_forever, daemon=True)
        t.start()
        try:
            with patch.dict(os.environ, {"LOCALAPPDATA": str(local)}):
                driver.verify_server()
                path = site/"index.html"
                original = path.read_bytes()
                path.write_bytes(original+b"\n<!-- CI altered fixture -->")
                rejected(driver.verify_server,"Candidate mismatch")
                path.write_bytes(original)
                driver.verify_server()
                print("PASS: exact candidate and altered-file rejection", flush=True)
                unmarked = local/"ParroDoc-Pruebas-F17"
                unmarked.mkdir()
                rejected(driver.workspace,"without F17 marker")
                unmarked.rmdir()  # Only the empty folder created by this CI harness.
                w = driver.workspace()
                assert w == unmarked and driver.workspace() == w
                rejected(lambda: driver.main(["50"],headless=True),"previous restoration")
                print("PASS: workspace isolation and premature stage rejection",flush=True)
                # CI-only throwaway passwords, never operator credentials.
                with patch("builtins.input",return_value="F17"), patch(
                    "getpass.getpass",side_effect=[
                        "F17-ci-fixture-master-X7", "F17-ci-fixture-backup-Y8",
                        "F17-ci-fixture-backup-Y8"]):
                    driver.main(["10"],headless=True)
                baseline = w/"evidencias"/"F17-10-baseline.json"
                data = json.loads(baseline.read_text(encoding="utf-8"))
                assert data["physical_status"] == "MEASURED_NOT_CERTIFIED"
                assert data["target"] == data["snapshot"]["rows"] == data["snapshot"]["photos"] == 10
                assert data["snapshot"]["all_fictitious"] and data["snapshot"]["each_one"]
                assert data["snapshot"]["fictitious_config"]
                assert len(data["search_ui_s"]) == 3 and data["unlock_s"] >= 0
                for fmt in ("json","pdoc"):
                    b = data["backups"][fmt]
                    p = baseline.parent/b["file"]
                    assert p.suffix == "."+fmt and p.stat().st_size == b["bytes"] > 0
                    assert hashlib.sha256(p.read_bytes()).hexdigest() == b["sha256"]
                    assert b["verify_s"] >= 0 and b["generate_and_save_s"] >= 0
                assert "Integridad: estructura y descifrado verificados" in data["storage_report"]
                rejected(lambda: driver.main(["10"],headless=True),"baseline already exists")
                rejected(lambda: driver.main(["50"],headless=True),"previous restoration")
                print("PASS: 10 records, 10 photos, search, lock/unlock, verified JSON/PDOC and storage report",flush=True)
                print("PASS: no overwrite of baseline and no progression without restoration",flush=True)
        finally:
            server.shutdown()
            server.server_close()
            t.join(timeout=5)
    print("F17 CI smoke test complete; restoration and all physical cases remain uncredited.",flush=True)

if __name__ == "__main__":
    main()
