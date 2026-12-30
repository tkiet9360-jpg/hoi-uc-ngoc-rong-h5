#!/usr/bin/env python3
"""Extract common Unity assets from a Unity build using UnityPy.

Usage:
  python tools/extract_unity_assets.py /path/to/UnityGame_Data /path/to/exported-assets
  python tools/extract_unity_assets.py /path/to/resources.assets /path/to/exported-assets

Keep related .resS/.resource files beside the source assets so UnityPy can resolve them.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

import UnityPy


def safe_name(value: str, fallback: str) -> str:
    value = re.sub(r"[^0-9A-Za-z._-]+", "_", value or "").strip("._")
    return (value[:100] or fallback)


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract textures, sprites, audio and text assets from Unity builds.")
    parser.add_argument("source", type=Path, help="Unity *_Data folder, .assets file, bundle, or APK")
    parser.add_argument("output", type=Path, help="Output folder")
    args = parser.parse_args()

    if not args.source.exists():
        parser.error(f"Source not found: {args.source}")

    args.output.mkdir(parents=True, exist_ok=True)
    env = UnityPy.load(str(args.source))
    counts: dict[str, int] = {}
    manifest: list[dict[str, object]] = []

    for index, obj in enumerate(env.objects):
        kind = obj.type.name
        try:
            data = obj.read()
            name = safe_name(getattr(data, "name", ""), f"{kind}_{index:05d}")
            folder = args.output / kind
            folder.mkdir(parents=True, exist_ok=True)
            saved: list[str] = []

            if kind == "Texture2D":
                image = data.image
                if image:
                    path = folder / f"{name}.png"
                    image.save(path)
                    saved.append(str(path.relative_to(args.output)))
            elif kind == "Sprite":
                image = data.image
                if image:
                    path = folder / f"{name}.png"
                    image.save(path)
                    saved.append(str(path.relative_to(args.output)))
            elif kind == "AudioClip":
                for sample_name, audio_bytes in data.samples.items():
                    path = folder / f"{name}_{safe_name(sample_name, 'audio')}.wav"
                    path.write_bytes(audio_bytes)
                    saved.append(str(path.relative_to(args.output)))
            elif kind == "TextAsset":
                raw = data.script
                if isinstance(raw, str):
                    raw = raw.encode("utf-8", errors="replace")
                path = folder / f"{name}.txt"
                path.write_bytes(raw)
                saved.append(str(path.relative_to(args.output)))

            if saved:
                counts[kind] = counts.get(kind, 0) + len(saved)
            manifest.append({
                "type": kind,
                "name": name,
                "path_id": int(obj.path_id),
                "files": saved,
            })
        except Exception as exc:  # preserve extraction progress if one asset is malformed
            manifest.append({
                "type": kind,
                "path_id": int(obj.path_id),
                "error": str(exc)[:500],
            })

    (args.output / "manifest.json").write_text(
        json.dumps({"counts": counts, "objects": manifest}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(json.dumps(counts, ensure_ascii=False, indent=2))
    print(f"Manifest: {args.output / 'manifest.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
