#!/usr/bin/env python3
"""Build releases/*.zip from ./extension and ./theme (reproducible: fixed timestamps, sorted files)."""
import json, pathlib, zipfile

root = pathlib.Path(__file__).resolve().parent.parent
PACKAGES = [("extension", "gold-dial"), ("theme", "gold-dial-theme")]

def build(folder, name):
    src = root / folder
    version = json.loads((src / "manifest.json").read_text())["version"]
    out = root / "releases" / f"{name}-{version}.zip"
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(src.rglob("*")):
            if p.is_file() and p.name != ".DS_Store":
                info = zipfile.ZipInfo(str(p.relative_to(src)), date_time=(2026, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                z.writestr(info, p.read_bytes())          # manifest.json sits at the zip root
    return out

if __name__ == "__main__":
    for folder, name in PACKAGES:
        print(build(folder, name))
