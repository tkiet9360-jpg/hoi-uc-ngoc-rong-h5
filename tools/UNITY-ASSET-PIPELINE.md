# Unity asset extraction (for the original PC build)

This repository is an H5 reimplementation, not a direct Unity-to-WebGL conversion.
The PC build is a binary Unity build, so its original resources must be extracted
and then integrated into the browser client.

## What the extractor exports

- `Texture2D` and `Sprite`: PNG images
- `AudioClip`: WAV samples when UnityPy can decode them
- `TextAsset`: text/binary payloads
- `manifest.json`: Unity object type, name, path ID, exported files, and per-object errors

Exported filenames include the Unity path ID so objects with identical names do not
overwrite each other.

## Run from the original ZIP

Install Python 3.10+ and dependencies:

```bash
python -m pip install -r tools/requirements.txt
python tools/extract_unity_assets.py "Hoi-Uc-Offline-PC-1.2-nhe.zip" "./extracted"
```

The script safely extracts the archive into a temporary directory, locates the Unity
`*_Data` folder, and passes that folder to UnityPy. The temporary copy is removed
after extraction; the exported files and manifest remain in `./extracted`.

You can also pass a complete Unity `*_Data` folder or an individual `.assets` file.
When passing an individual asset file, keep matching `.resS` and other sidecar
resource files beside it. Passing the complete `*_Data` folder is preferred.

## Next integration stages

1. Review `manifest.json` and group extracted images by character, monster, map, UI,
   equipment, and effects.
2. Build sprite atlases and animation frame sequences from the actual source assets.
3. Identify map/background assets and audio, then add only required files to the H5
   offline cache (avoid precaching every raw export).
4. Inspect `Assembly-CSharp.dll` separately with a .NET decompiler and reimplement
   game rules in JavaScript. Unity scenes, C# gameplay, and physics are not converted
   by UnityPy.

## Limitations

- UnityPy extraction does not convert Unity scenes, C# gameplay code, physics, or
  networking into JavaScript.
- Extracted art still needs to be mapped into sprite sheets, animation states, maps,
  and UI for the H5 client.
- Do not publish copyrighted assets unless you have the right to do so.
