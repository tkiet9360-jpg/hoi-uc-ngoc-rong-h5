#!/usr/bin/env python3
"""Extract assets from a Unity build folder, .assets file, or PC game ZIP.

Examples:
  python tools/extract_unity_assets.py "Hoi-Uc-Offline-PC-1.2-nhe.zip" extracted
  python tools/extract_unity_assets.py "Game_Data" extracted

Keep .resS/.resource files beside Unity asset files; UnityPy resolves them by name.
"""
from __future__ import annotations

import argparse
import json
import re
import tempfile
import zipfile
from pathlib import Path

import UnityPy


def safe_name(value: str, fallback: str) -> str:
    value = re.sub(r"[^0-9A-Za-z._-]+", "_", value or "").strip("._")
    return (value[:100] or fallback)


def locate_unity_source(root: Path) -> Path:
    """Prefer a Unity *_Data folder, otherwise use the extracted archive root."""
    candidates = sorted(
        (p for p in root.rglob("*_Data") if p.is_dir()),
        key=lambda p: (len(p.parts), str(p).lower()),
    )
    if candidates:
        return candidates[0]
    if any(root.rglob("resources.assets")) or any(root.rglob("globalgamemanagers")):
        return root
    raise RuntimeError("Không tìm thấy thư mục *_Data, resources.assets hoặc globalgamemanagers trong ZIP.")


def extract(source: Path, output: Path) -> int:
    output.mkdir(parents=True, exist_ok=True)
    env = UnityPy.load(str(source))
    counts: dict[str, int] = {}
    manifest: list[dict[str, object]] = []

    for index, obj in enumerate(env.objects):
        kind = obj.type.name
        try:
            data = obj.read()
            name = safe_name(getattr(data, "name", ""), f"{kind}_{index:05d}")
            # path_id prevents same-named Unity objects from overwriting one another.
            stem = f"{name}_{int(obj.path_id)}"
            folder = output / kind
            folder.mkdir(parents=True, exist_ok=True)
            saved: list[str] = []

            if kind in {"Texture2D", "Sprite"}:
                image = data.image
                if image:
                    path = folder / f"{stem}.png"
                    image.save(path)
                    saved.append(str(path.relative_to(output)))
            elif kind == "AudioClip":
                for sample_name, audio_bytes in data.samples.items():
                    path = folder / f"{stem}_{safe_name(sample_name, 'audio')}.wav"
                    path.write_bytes(audio_bytes)
                    saved.append(str(path.relative_to(output)))
            elif kind == "TextAsset":
                raw = data.script
                if isinstance(raw, str):
                    raw = raw.encode("utf-8", errors="replace")
                path = folder / f"{stem}.txt"
                path.write_bytes(raw)
                saved.append(str(path.relative_to(output)))

            if saved:
                counts[kind] = counts.get(kind, 0) + len(saved)
            manifest.append({
                "type": kind,
                "name": name,
                "path_id": int(obj.path_id),
                "files": saved,
            })
        except Exception as exc:
            manifest.append({
                "type": kind,
                "path_id": int(obj.path_id),
                "error": str(exc)[:500],
            })

    (output / "manifest.json").write_text(
        json.dumps({"counts": counts, "objects": manifest}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(json.dumps(counts, ensure_ascii=False, indent=2))
    print(f"Manifest: {output / 'manifest.json'}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Extract textures, sprites, audio and text assets from Unity builds or PC ZIP archives."
    )
    parser.add_argument("source", type=Path, help="Unity *_Data folder, .assets file, bundle, APK, or ZIP")
    parser.add_argument("output", type=Path, help="Output folder")
    args = parser.parse_args()

    if not args.source.exists():
        parser.error(f"Source not found: {args.source}")

    if zipfile.is_zipfile(args.source):
        with tempfile.TemporaryDirectory(prefix="hoiuc-unity-") as temp:
            root = Path(temp)
            with zipfile.ZipFile(args.source) as archive:
                for item in archive.infolist():
                    target = (root / item.filename).resolve()
                    if root.resolve() not in target.parents and target != root.resolve():
                        raise RuntimeError(f"Đường dẫn không an toàn trong ZIP: {item.filename}")
                archive.extractall(root)
            unity_source = locate_unity_source(root)
            print(f"Unity source: {unity_source.relative_to(root)}")
            return extract(unity_source, args.output)

    return extract(args.source, args.output)


if __name__ == "__main__":
    raise SystemExit(main())
