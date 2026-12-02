"""Build the downloadable GTA Neon City pack: split a game folder into zip parts + manifest.json.

    python build_pack.py GAME_DIR OUT_DIR [--part-mb 80] [--base URL] [--optional-prefix assets/hires ...]

GAME_DIR is the folder that contains main.py. Every zip stores paths relative to GAME_DIR, so the
launcher just unpacks them on top of each other. ``core.zip`` holds everything outside assets/;
assets/ is cut into ~part-mb pieces. Upload OUT_DIR/* to wherever ``--base`` points (default: next to
manifest.json), then publish manifest.json last so clients never see a half-uploaded pack.
Parts under 100 MB can live in this git repo (GitHub Pages); the full pack is several GB and needs
object storage (for example a Cloudflare R2 bucket served as pack.newgodev.com).
"""
import argparse
import datetime
import hashlib
import json
import os
import sys
import zipfile

SKIP_DIRS = {"__pycache__", ".venv", ".pytest_cache", ".git", "out"}
SKIP_FILES = {"profile.json", "settings.json", ".gitignore"}
SKIP_SUFFIX = (".pyc", ".pyo", ".log", ".tmp")
STORED_SUFFIX = (".png", ".jpg", ".jpeg", ".webp", ".ogg", ".mp3", ".zip", ".gz", ".bz2", ".xz", ".mp4", ".glb")
CHUNK = 1 << 20


def collect(game_dir):
    files = []
    for root, dirs, names in os.walk(game_dir):
        rel_root = os.path.relpath(root, game_dir).replace("\\", "/")
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not (rel_root == "tools" and d == "out"))
        for name in sorted(names):
            if name in SKIP_FILES or name.lower().endswith(SKIP_SUFFIX):
                continue
            path = os.path.join(root, name)
            rel = os.path.relpath(path, game_dir).replace("\\", "/")
            files.append((rel, os.path.getsize(path)))
    return files


def group(files, part_bytes):
    core = [f for f in files if not f[0].startswith("assets/")]
    assets = [f for f in files if f[0].startswith("assets/")]
    groups = [("core", core)] if core else []
    current, size, index = [], 0, 1
    for rel, nbytes in assets:
        if current and size + nbytes > part_bytes:
            groups.append(("assets-%03d" % index, current))
            current, size, index = [], 0, index + 1
        current.append((rel, nbytes))
        size += nbytes
    if current:
        groups.append(("assets-%03d" % index, current))
    return groups


def write_part(game_dir, out_dir, name, members):
    path = os.path.join(out_dir, name + ".zip")
    digest = hashlib.sha256()
    unpacked = 0
    with zipfile.ZipFile(path, "w", allowZip64=True) as zf:
        for rel, nbytes in members:
            method = zipfile.ZIP_STORED if rel.lower().endswith(STORED_SUFFIX) else zipfile.ZIP_DEFLATED
            zf.write(os.path.join(game_dir, rel), rel, compress_type=method)
            unpacked += nbytes
    with open(path, "rb") as fh:
        while True:
            block = fh.read(CHUNK)
            if not block:
                break
            digest.update(block)
    return {"file": name + ".zip", "size": os.path.getsize(path), "sha256": digest.hexdigest(), "unpacked": unpacked}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("game_dir")
    ap.add_argument("out_dir")
    ap.add_argument("--part-mb", type=int, default=80)
    ap.add_argument("--base", default="", help="URL (absolute or relative to manifest.json) that holds the zip parts")
    ap.add_argument("--mirror", action="append", default=[], help="extra base URL tried when the first fails")
    ap.add_argument("--optional-prefix", action="append", default=[],
                    help="parts made only of files under this assets/ prefix are optional (skipped by --lite)")
    ap.add_argument("--version", default="")
    args = ap.parse_args()
    game_dir = os.path.abspath(args.game_dir)
    if not os.path.isfile(os.path.join(game_dir, "main.py")):
        sys.exit("%s has no main.py" % game_dir)
    os.makedirs(args.out_dir, exist_ok=True)
    files = collect(game_dir)
    groups = group(files, args.part_mb * 1024 * 1024)
    parts = []
    for name, members in groups:
        info = write_part(game_dir, args.out_dir, name, members)
        info["required"] = not (args.optional_prefix and all(
            any(rel.startswith(p) for p in args.optional_prefix) for rel, _ in members))
        parts.append(info)
        print("%-14s %5d files  %8.1f MB zip  %s" % (name, len(members), info["size"] / 1048576.0, info["sha256"][:12]))
    fingerprint = hashlib.sha256("".join(p["sha256"] for p in parts).encode()).hexdigest()[:8]
    manifest = {
        "name": "GTA Neon City",
        "version": args.version or "%s-%s" % (datetime.date.today().strftime("%Y%m%d"), fingerprint),
        "base": args.base,
        "mirrors": args.mirror,
        "total_download": sum(p["size"] for p in parts),
        "total_unpacked": sum(p["unpacked"] for p in parts),
        "parts": parts,
    }
    with open(os.path.join(args.out_dir, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1)
    print("manifest.json  %d parts  download %.2f GB  unpacked %.2f GB  version %s" % (
        len(parts), manifest["total_download"] / 2.0 ** 30, manifest["total_unpacked"] / 2.0 ** 30, manifest["version"]))


if __name__ == "__main__":
    main()
