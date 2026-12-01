#!/usr/bin/env python3
"""ProxyFaMega v2.5 — build packages:

    dist/ProxyFaMega-v<version>-chrome.zip    MV3, load unpacked (Chrome / Brave ...)
    dist/ProxyFaMega-v<version>-edge.zip       MV3, load unpacked (Edge)
    dist/ProxyFaMega-v<version>-firefox.zip    MV2, unzip then load via about:debugging
    dist/ProxyFaMega-v<version>-firefox.xpi    MV2, the file itself loads via about:debugging / about:addons
    dist/ProxyFaMega-v<version>-all.zip        everything: Extention/{chrome,edge,firefox} + Source/

Per-browser zips contain ONE top folder (ProxyFaMega-<browser>/) so they
extract cleanly and can be loaded unpacked right away. The .xpi keeps the
manifest at its root (load the file itself as a temporary add-on)."""
import json
import os
import shutil
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
DIST = os.path.join(ROOT, "dist")
VERSION = json.load(open(os.path.join(SRC, "manifests", "chrome.json")))["version"]

SHARED = ["common", "popup", "options", "content", "assets", "_locales"]
TARGETS = {
    "chrome": {"manifest": "chrome.json", "background": "chromium.js"},
    "edge": {"manifest": "chrome.json", "background": "chromium.js"},
    "firefox": {"manifest": "firefox.json", "background": "firefox.js"},
}
SOURCE_ITEMS = ["src", "test", "scripts", "screenshots", "README.md", "CHANGELOG.md", "CONTRIBUTING.md", "PRIVACY.md", "LICENSE", ".github", ".gitignore"]


def copy_tree(src, dst):
    shutil.copytree(src, dst, dirs_exist_ok=True)


def build_extension(target, cfg, out):
    for item in SHARED:
        copy_tree(os.path.join(SRC, item), os.path.join(out, item))
    shutil.copy(os.path.join(SRC, "manifests", cfg["manifest"]), os.path.join(out, "manifest.json"))
    shutil.copy(os.path.join(SRC, "background", cfg["background"]), os.path.join(out, "background.js"))
    shutil.copy(os.path.join(ROOT, "LICENSE"), os.path.join(out, "LICENSE"))


def main():
    if os.path.exists(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)

    work = os.path.join(DIST, "_work")

    # ---- per-browser builds ----
    counts = {}
    for target, cfg in TARGETS.items():
        out = os.path.join(work, target)
        os.makedirs(out)
        build_extension(target, cfg, out)
        n = sum(len(files) for _d, _dn, files in os.walk(out))
        counts[target] = n
        print(f"built {target:8s} ({n} files)")

    # ---- per-browser zips (one top folder, load unpacked) ----
    for target in TARGETS:
        zpath = os.path.join(DIST, f"ProxyFaMega-v{VERSION}-{target}.zip")
        top = f"ProxyFaMega-{target}"
        with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
            src = os.path.join(work, target)
            for dirpath, _dirs, files in os.walk(src):
                for f in sorted(files):
                    full = os.path.join(dirpath, f)
                    rel = os.path.join(top, os.path.relpath(full, src))
                    zf.write(full, rel)
        print(f"  -> ProxyFaMega-v{VERSION}-{target}.zip  ({os.path.getsize(zpath) // 1024} KB)")

    # ---- firefox .xpi (manifest at the zip root) ----
    xipath = os.path.join(DIST, f"ProxyFaMega-v{VERSION}-firefox.xpi")
    with zipfile.ZipFile(xipath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        src = os.path.join(work, "firefox")
        for dirpath, _dirs, files in os.walk(src):
            for f in sorted(files):
                full = os.path.join(dirpath, f)
                zf.write(full, os.path.relpath(full, src))
    print(f"  -> ProxyFaMega-v{VERSION}-firefox.xpi  ({os.path.getsize(xipath) // 1024} KB)")

    # ---- the all-in-one package: Extention/ + Source/ ----
    bundle = os.path.join(work, f"ProxyFaMega-v{VERSION}")
    ext_root = os.path.join(bundle, "Extention")
    src_root = os.path.join(bundle, "Source")
    for target in TARGETS:
        shutil.copytree(os.path.join(work, target), os.path.join(ext_root, target))
    os.makedirs(src_root)
    for item in SOURCE_ITEMS:
        full = os.path.join(ROOT, item)
        if not os.path.exists(full):
            continue
        if os.path.isdir(full):
            copy_tree(full, os.path.join(src_root, item))
        else:
            shutil.copy(full, os.path.join(src_root, item))
    n_src = sum(len(files) for _d, _dn, files in os.walk(src_root))

    zpath = os.path.join(DIST, f"ProxyFaMega-v{VERSION}-all.zip")
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for dirpath, _dirs, files in os.walk(bundle):
            for f in sorted(files):
                full = os.path.join(dirpath, f)
                rel = os.path.relpath(full, bundle)
                zf.write(full, rel)
    print(f"  -> ProxyFaMega-v{VERSION}-all.zip  ({sum(counts.values())} extension files + {n_src} source files, {os.path.getsize(zpath) // 1024} KB)")

    shutil.rmtree(work)
    print("\nOK: per-browser zips + xpi + all-in-one are in dist/")


if __name__ == "__main__":
    main()
