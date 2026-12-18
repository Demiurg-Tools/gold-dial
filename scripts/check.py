#!/usr/bin/env python3
"""Static checks for the repository. Run: python3 scripts/check.py  (exit code 1 on any failure)."""
import hashlib, json, pathlib, re, shutil, subprocess, sys, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
ext = root / "extension"
errors = []
def fail(msg): errors.append(msg); print("FAIL", msg)
def ok(msg): print("ok  ", msg)

# --- manifest ---------------------------------------------------------------
mf = json.loads((ext / "manifest.json").read_text())
if mf.get("manifest_version") != 3: fail("manifest_version must be 3")
if not re.fullmatch(r"\d+(\.\d+){0,3}", mf.get("version", "")): fail("version must look like 1.2.3")
if len(mf.get("description", "")) > 132: fail("description is longer than 132 characters (Chrome Web Store limit)")
if len(mf.get("name", "")) > 75: fail("name is longer than 75 characters")
referenced = set(mf.get("icons", {}).values())
referenced |= set(mf.get("action", {}).get("default_icon", {}).values())
referenced |= set(mf.get("chrome_url_overrides", {}).values())
referenced.add(mf.get("background", {}).get("service_worker", ""))
for cs in mf.get("content_scripts", []): referenced |= set(cs.get("js", []))
for f in filter(None, referenced):
    if not (ext / f).is_file(): fail(f"manifest references missing file: {f}")
ok("manifest")

# --- html / css references --------------------------------------------------
for html in ext.glob("*.html"):
    for ref in re.findall(r'(?:src|href)="([^"#?]+)"', html.read_text()):
        if not ref.startswith(("http", "chrome")) and not (ext / ref).is_file():
            fail(f"{html.name} references missing file: {ref}")
for css in ext.rglob("*.css"):
    for ref in re.findall(r"url\(([^)]+)\)", css.read_text()):
        ref = ref.strip("'\"")
        if not ref.startswith(("http", "data:")) and not (css.parent / ref).is_file():
            fail(f"{css.relative_to(root)} references missing file: {ref}")
ok("file references")

# --- JavaScript syntax --------------------------------------------------------
node = shutil.which("node")
if node:
    for js in ext.glob("*.js"):
        r = subprocess.run([node, "--check", str(js)], capture_output=True, text=True)
        if r.returncode: fail(f"syntax error in {js.name}: {r.stderr.strip()}")
    ok("javascript syntax")
else:
    print("skip javascript syntax (node not found)")

# --- hygiene: English only, no secrets ---------------------------------------
TEXT = {".js", ".html", ".css", ".json", ".md", ".py", ".yml", ".yaml"}
cyr = re.compile("[\u0400-\u04FF]"); secret = re.compile(r"(ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|BEGIN (RSA|OPENSSH) PRIVATE KEY|api[_-]?key\s*[:=]\s*['\"][^'\"]{8,})", re.I)
for p in root.rglob("*"):
    if p.is_file() and p.suffix in TEXT and ".git" not in p.parts and p.name != "LICENSES.md":
        t = p.read_text(errors="ignore")
        if cyr.search(t): fail(f"non-English (Cyrillic) text in {p.relative_to(root)}")
        if secret.search(t): fail(f"possible secret in {p.relative_to(root)}")
ok("English-only, no secrets")

# --- browser theme manifest ---------------------------------------------------
tm = json.loads((root / "theme" / "manifest.json").read_text())
if "theme" not in tm or not tm["theme"].get("colors"): fail("theme/manifest.json needs theme.colors")
for k, v in tm.get("theme", {}).get("colors", {}).items():
    if not (isinstance(v, list) and len(v) == 3 and all(isinstance(x, int) and 0 <= x <= 255 for x in v)): fail(f"theme color {k} must be [r, g, b]")
ok("theme manifest")

# --- release archives must match the sources ----------------------------------
for folder, name in (("extension", "gold-dial"), ("theme", "gold-dial-theme")):
    src = root / folder
    version = json.loads((src / "manifest.json").read_text())["version"]
    zpath = root / "releases" / f"{name}-{version}.zip"
    if not zpath.is_file():
        fail(f"missing {zpath.relative_to(root)} — run: python3 scripts/package.py"); continue
    with zipfile.ZipFile(zpath) as z:
        inzip = {n: hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist()}
    onDisk = {str(p.relative_to(src)): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in src.rglob("*") if p.is_file() and p.name != ".DS_Store"}
    if inzip != onDisk: fail(f"{zpath.name} is out of date — run: python3 scripts/package.py")
    else: ok(f"{zpath.name} matches {folder}/")

sys.exit(1 if errors else 0)
