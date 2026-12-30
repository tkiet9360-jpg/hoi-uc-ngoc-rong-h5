# Unity asset extraction (for the original PC build)

This repository currently contains a browser prototype, not a converted Unity game.
The original PC build is a binary Unity build, so its assets must be extracted before
they can be reused in an H5 remake.

## What this tool extracts

- `Texture2D`: PNG textures
- `Sprite`: PNG sprites
- `AudioClip`: WAV audio samples when UnityPy can decode them
- `TextAsset`: text/binary text assets

It writes `manifest.json` so exported files can be mapped back to Unity object names and path IDs.

## Run

Install Python 3.10+ and dependencies:

```bash
python -m pip install -r tools/requirements.txt
python tools/extract_unity_assets.py "/path/to/Hoi Uc Offline_Data" "./extracted"
```

If you only have `resources.assets`, pass that file instead. Keep its matching
`.resS` and other sidecar resource files in the same directory. For best results,
pass the complete Unity `*_Data` directory.

## Important limitations

- This does not convert Unity scenes, C# gameplay code, physics, or networking into JavaScript.
- `Assembly-CSharp.dll` is managed code and needs separate .NET decompilation/reimplementation.
- Extracted art still needs to be organized into sprite sheets, animation states, maps, and UI for the H5 client.
- Do not publish copyrighted assets unless you have the right to do so.

The original PC archive is not currently available in the working files for this project.
When the Unity build files are available again, run this extractor first; then build the H5
asset pipeline from the actual extracted resources rather than drawing substitute characters.
