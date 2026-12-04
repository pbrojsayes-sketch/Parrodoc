"""F17 Windows/Chrome: external audit driver; no change to the candidate.
Only the dedicated, fictitious F17 profile is used. No direct storage writes.
Install Playwright in a local venv; no browser download is needed.
"""
import argparse
import datetime as dt
import getpass
import hashlib
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
import time
import urllib.request
import uuid
import zlib

BASE = "c22bebe5f57dd716e31cfc1e964ee11e71a47faf"
URL = "http://127.0.0.1:18765/"
BLOBS = {
    "index.html": "9dcab42825ad59fa7fa519b482cb986fb1cffd48",
    "sw.js": "877d02af265a08be00c037a1c9096d33be94bc1b",
    "manifest.webmanifest": "1ccd9a9e9ea138071c3aeda76606fd41a6438ff1",
    "icon.svg": "dc2784a2c0d850f92d5bdd69b926d15ecceb70cc",
}
CONFIG = {"parish": "PARROQUIA FICTICIA F17", "place": "LUGAR FICTICIO",
          "priest": "RESPONSABLE FICTICIO", "diocese": "DIOCESIS FICTICIA",
          "locality": "LOCALIDAD FICTICIA", "contact": "CONTACTO FICTICIO"}

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def blob_hash(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def verify_server():
    # Never serve the repository or backups. Verify the already-running local server.
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for name, expected in BLOBS.items():
        with opener.open(URL + name, timeout=5) as response:
            require(response.geturl() == URL + name, "Unexpected server redirect")
            require(blob_hash(response.read()) == expected, "Candidate mismatch: " + name)

def workspace():
    root = Path(os.environ["LOCALAPPDATA"]) / "ParroDoc-Pruebas-F17"
    marker = root / "f17-workspace.json"
    if not root.exists():
        root.mkdir()
        marker.write_text(json.dumps({"base": BASE, "url": URL, "id": uuid.uuid4().hex}),
                          encoding="utf-8")
    require(marker.is_file(), "Existing folder without F17 marker; stop.")
    data = json.loads(marker.read_text(encoding="utf-8"))
    require(data.get("base") == BASE and data.get("url") == URL and data.get("id"),
            "Invalid workspace marker")
    (root / "evidencias").mkdir(exist_ok=True)
    return root

def chrome_path():
    for env in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
        base = os.environ.get(env)
        if base:
            p = Path(base) / "Google/Chrome/Application/chrome.exe"
            if p.is_file():
                return p
    raise RuntimeError("Chrome not found in standard Windows locations")

def png(n):
    # Distinct, wholly synthetic RGB pattern: 320 x 240, no personal image.
    def chunk(kind, data):
        return (struct.pack(">I", len(data)) + kind + data +
                struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff))
    rows = bytearray()
    for y in range(240):
        rows.append(0)
        for x in range(320):
            rows.extend(((x//16*17+n*3)%256, (y//16*19+n*5)%256,
                         ((x+y)//20*23+n*7)%256))
    return (b"\x89PNG\r\n\x1a\n" +
            chunk(b"IHDR", struct.pack(">IIBBBBB", 320, 240, 8, 2, 0, 0, 0)) +
            chunk(b"IDAT", zlib.compress(rows, 6)) + chunk(b"IEND", b""))

def save_report(path, data):
    # Never overwrite evidence.
    with path.open("x", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def stamp():
    return dt.datetime.now().strftime("%Y%m%d-%H%M%S-%f")

def main(argv=None, *, headless=False):
    parser = argparse.ArgumentParser()
    parser.add_argument("target", nargs="?", type=int, choices=(10, 50, 100))
    parser.add_argument("--verify", choices=("json", "pdoc"))
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args(argv)
    require(args.open or args.target, "Choose 10, 50, 100 or --open")
    require(not (args.open and (args.target or args.verify)), "--open is separate")
    require(os.name == "nt", "Windows only")
    require(not headless or os.environ.get("GITHUB_ACTIONS") == "true", "Headless mode reserved for CI")
    verify_server()
    root, chrome = workspace(), chrome_path()
    profile, out = root / "perfil-chrome", root / "evidencias"
    print("F17 workspace:", root)
    if args.open:
        require(profile.exists(), "F17 profile not created yet")
        subprocess.Popen([str(chrome), "--user-data-dir=" + str(profile),
                          "--no-first-run", URL])
        return

    from playwright.sync_api import sync_playwright, expect

    target = args.target
    baseline_file = out / ("F17-%d-baseline.json" % target)
    require(baseline_file.exists() if args.verify else not baseline_file.exists(),
            "Missing baseline for verification, or baseline already exists. Do not overwrite.")
    previous = {10: 0, 50: 10, 100: 50}[target]
    if not args.verify and previous:
        for fmt in ("json", "pdoc"):
            require(any(out.glob("F17-%d-verify-%s-*.json" % (previous, fmt))),
                    "Complete both previous restoration checks before proceeding.")
        for fmt in ("json", "pdoc"):
            records = [json.loads(p.read_text(encoding="utf-8"))
                       for p in out.glob("F17-%d-verify-%s-*.json" % (previous, fmt))]
            require(any(x.get("match") is True for x in records),
                    "Previous restoration not matched.")
    print("Close every Chrome window belonging to F17 only. Leave other profiles alone.")
    require(input("Type F17 to continue with fictitious data: ").strip() == "F17",
            "Cancelled")
    secret = getpass.getpass("Fictitious F17 master password (12-128 chars): ")
    require(12 <= len(secret) <= 128, "Invalid password length")
    restoration_seconds = None
    if args.verify:
        require(input("Confirm that you created a sentinel record AFTER the backup, restored the selected format, and saved the preventive backup externally. Type RESTORED: ").strip() == "RESTORED", "Restoration not declared")
        elapsed = input("Observed restoration seconds (from final confirmation to lock; blank if not measured): ").strip()
        if elapsed:
            restoration_seconds = float(elapsed.replace(",", "."))
            require(0 < restoration_seconds < 86400, "Invalid duration")
    backup_secret = None
    if not args.verify:
        backup_secret = getpass.getpass("Fictitious backup password (12-128 chars): ")
        require(12 <= len(backup_secret) <= 128 and backup_secret != secret,
                "Use a different fictitious backup password")
        require(getpass.getpass("Repeat backup password: ") == backup_secret,
                "Passwords differ")
    phase = "launch"
    started = time.perf_counter()
    result = {"base": BASE, "origin": URL, "target": target,
              "date": dt.datetime.now().isoformat(), "physical_status": "MEASURED_NOT_CERTIFIED"}
    with sync_playwright() as pw:
        context = pw.chromium.launch_persistent_context(
            str(profile), executable_path=str(chrome), headless=headless,
            accept_downloads=True, args=["--no-first-run"])
        try:
            page = context.pages[0] if context.pages else context.new_page()
            page.set_default_timeout(30000)
            unexpected = []
            def dialog(d):
                if d.type == "prompt" and d.message == "Confirma la contraseña de acceso":
                    d.accept(secret)
                else:
                    unexpected.append(d.type)
                    d.dismiss()
            page.on("dialog", dialog)
            response = page.goto(URL, wait_until="domcontentloaded")
            require(response is not None and blob_hash(response.body()) == BLOBS["index.html"],
                    "Browser response is not the frozen index")
            expect(page.locator("#gate")).to_be_visible()
            expect(page.locator("#unlock")).to_be_enabled()
            page.wait_for_function("!busy")
            create = "Crear archivo" in page.locator("#unlock").inner_text()
            require(not create or (target == 10 and not args.verify),
                    "Unexpected empty archive")
            def unlocked():
                page.locator("#secret").fill(secret)
                if create and page.locator("#repeatSecret").is_visible():
                    page.locator("#repeatSecret").fill(secret)
                t = time.perf_counter()
                page.locator("#unlock").click()
                expect(page.locator("#form")).to_be_visible(timeout=30000)
                page.wait_for_function("!busy && !!vaultKey")
                return round(time.perf_counter()-t, 3)
            phase = "unlock"
            result["initial_unlock_s"] = unlocked()
            result["browser"] = page.evaluate("navigator.userAgent")
            # Read-only introspection. Return only counts, digest, and identity flag.
            # No keys or record contents leave the page.
            def snapshot():
                return page.evaluate("""async () => {
                    const rows=archiveRead(), photos=await photoExport(), cfg=backupConfig();
                    const canonical=v=>Array.isArray(v)?v.map(canonical):
                      v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
                    const ordered={rows:rows.sort((a,b)=>a.id.localeCompare(b.id)),
                      photos:photos.sort((a,b)=>a.recordId.localeCompare(b.recordId)),cfg};
                    const data=new TextEncoder().encode(JSON.stringify(canonical(ordered)));
                    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
                      x=>x.toString(16).padStart(2,'0')).join('');
                    const names=rows.map(r=>r.person).sort();
                    const expected=Array.from({length:rows.length},(_,i)=>'F17 FICTICIO '+String(i+1).padStart(3,'0'));
                    return {rows:rows.length, photos:photos.reduce((s,p)=>s+p.items.length,0),
                      all_fictitious:JSON.stringify(names)===JSON.stringify(expected),
                      each_one:photos.length===rows.length&&photos.every(p=>p.items.length===1&&p.removed.length===0),
                      fictitious_config:cfg?.parish==='PARROQUIA FICTICIA F17',
                      sha256:digest};
                }""")
            phase = "initial guard"
            initial = snapshot()
            require(initial["all_fictitious"], "Unexpected archive content; no writes allowed")
            require(not unexpected, "Unexpected dialog before writes")
            if create:
                require(initial["rows"] == 0 and initial["photos"] == 0, "New archive not empty")
                page.locator('[data-view="settings"]').click()
                for k, value in CONFIG.items():
                    page.locator("#"+k).fill(value)
                if page.locator("#removeLogo").is_visible():
                    page.locator("#removeLogo").click()
                page.locator("#saveInstitution").click()
                page.wait_for_function("!busy")
            initial = snapshot()
            require(initial["fictitious_config"] and initial["each_one"],
                    "F17 configuration or photo count mismatch")
            if args.verify:
                baseline = json.loads(baseline_file.read_text(encoding="utf-8"))
                result.update({"format": args.verify, "observed": initial,
                               "operator_declared_restoration": True,
                               "operator_restoration_s": restoration_seconds,
                               "match": initial == baseline["snapshot"]})
                save_report(out / ("F17-%d-verify-%s-%s.json" %
                                  (target,args.verify,stamp())), result)
                require(result["match"], "Restored content differs from baseline")
                print("Content digest and counts match baseline.")
                return
            require(not unexpected, "Unexpected dialog before generation")
            require(initial["rows"] == previous and initial["photos"] == previous,
                    "Unexpected starting count; stop without adding records")
            if previous:
                old = json.loads((out/("F17-%d-baseline.json"%previous)).read_text(encoding="utf-8"))
                require(initial == old["snapshot"], "Previous stage content changed")
            phase = "generate via UI"
            t = time.perf_counter()
            page.locator('[data-view="sac"]').click()
            page.locator("#sacrament").select_option("baptism")
            for n in range(previous+1,target+1):
                page.locator("#archiveNew").click()
                for k, value in {"person":"F17 FICTICIO %03d"%n, "volume":"17",
                                 "folio":str(n), "record":str(n),
                                 "act":"TRANSCRIPCION SINTETICA F17 %03d. SIN VALIDEZ."%n,
                                 "margin":"PRUEBA DE CAPACIDAD"}.items():
                    page.locator("#"+k).fill(value)
                page.locator("#archiveSave").click()
                expect(page.locator("#archiveStatus")).to_contain_text("archivado correctamente")
                page.wait_for_function("!busy")
                expect(page.locator("#photoAdd")).to_be_enabled()
                page.wait_for_function("document.querySelectorAll('#photoList .photoTile').length===0")
                page.locator("#photoFiles").set_input_files(
                    {"name":"F17-%03d.png"%n,"mimeType":"image/png","buffer":png(n)})
                page.locator("#photoAdd").click()
                expect(page.locator("#photoList .photoTile")).to_have_count(1)
                page.wait_for_function("!busy")
                require(not unexpected,"Unexpected dialog; stopped")
                if n%10==0:
                    usage = page.evaluate("navigator.storage.estimate()")
                    require(not usage.get("quota") or usage.get("usage",0)/usage["quota"] < 0.8,
                            "Storage quota warning; stop")
                if n%10==0:
                    print("Archived",n,"of",target,flush=True)
            result["generation_s"] = round(time.perf_counter()-t,3)
            phase = "integrity and search"
            result["snapshot"] = snapshot()
            require(result["snapshot"]["rows"] == target and result["snapshot"]["photos"] == target
                    and result["snapshot"]["all_fictitious"] and result["snapshot"]["each_one"],
                    "Final count or content mismatch")
            page.locator('[data-view="archive"]').click()
            searches=[]
            for n in (1,(target+1)//2,target):
                name="F17 FICTICIO %03d"%n
                t=time.perf_counter()
                page.locator("#archiveQuery").fill(name)
                expect(page.locator("#archiveList > p").first).to_have_text(
                    "1 de %d registros del archivo general"%target)
                expect(page.locator("#archiveList strong").filter(has_text=name)).to_be_visible()
                searches.append(round(time.perf_counter()-t,3))
            page.locator("#clearSearch").click()
            result["search_ui_s"] = searches
            page.locator("#lockNow").click()
            expect(page.locator("#gate")).to_be_visible()
            result["unlock_s"] = unlocked()
            require(snapshot()==result["snapshot"],"Content changed after lock/unlock")
            phase = "backup export and verification"
            page.locator('[data-view="settings"]').click()
            result["backups"]={}
            for fmt,button in (("json","#backupCreate"),("pdoc","#blockBackup")):
                page.locator("#backupPass").fill(backup_secret)
                page.locator("#backupRepeat").fill(backup_secret)
                path=out/("F17-%d-%s.%s"%(target,stamp(),fmt))
                t=time.perf_counter()
                with page.expect_download(timeout=120000) as download:
                    page.locator(button).click()
                download.value.save_as(str(path))
                page.wait_for_function("!busy")
                expect(page.locator("#backupStatus")).to_contain_text("generado y verificado")
                duration=round(time.perf_counter()-t,3)
                require(path.stat().st_size>0,"Empty backup")
                page.locator("#backupFile").set_input_files(str(path))
                page.locator("#restorePass").fill(backup_secret)
                t=time.perf_counter()
                page.locator("#backupVerify").click()
                expect(page.locator("#backupStatus")).to_contain_text("Respaldo válido: %d partidas"%target)
                expect(page.locator("#backupRestore")).to_be_enabled()
                page.wait_for_function("!busy")
                result["backups"][fmt]={"file":path.name,"bytes":path.stat().st_size,
                    "generate_and_save_s":duration,"verify_s":round(time.perf_counter()-t,3),
                    "sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
            phase = "storage"
            page.locator("#storageScan").click()
            expect(page.locator("#storageReport")).to_contain_text("Integridad: estructura y descifrado verificados")
            result["storage_report"]=page.locator("#storageReport").inner_text()
            result["storage_estimate"]=page.evaluate("navigator.storage.estimate()")
            require("Advertencia:" not in result["storage_report"],"Storage warning; stop")
            require(not unexpected,"Unexpected dialog")
            require(snapshot()==result["snapshot"],"Content changed during backups")
            result["elapsed_s"]=round(time.perf_counter()-started,3)
            save_report(baseline_file,result)
            print("Baseline and encrypted backups:",out)
            print("Restoration remains pending: use --open and restore JSON, then --verify json; repeat PDOC.")
        except Exception as e:
            # Do not print Playwright traces: may contain form values.
            save_report(out/("F17-error-"+stamp()+".json"),
                        {"phase":phase,"type":type(e).__name__,"target":target,
                         "status":"STOPPED_NOT_CERTIFIED"})
            print("STOPPED in phase:",phase,"; type:",type(e).__name__,file=sys.stderr)
            print("Preserve the F17 profile and backups; do not delete or retry blindly.",file=sys.stderr)
            sys.exit(1)
        finally:
            context.close()

if __name__ == "__main__":
    main()
