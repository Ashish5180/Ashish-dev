# Rolling Quest 3D portfolio build

Source [Ashish5180/rolling-quest-3d](https://github.com/Ashish5180/rolling-quest-3d/tree/1ded2a04e71da75c778814111345d76196ab3f1f) with Godot 4.7.2, single-threaded release Web template, GL Compatibility. This is the game running locally in an iframe. The web build replaces unsupported HUD emoji with text and adjusts the ambient and directional lighting to 0.38 and 0.68. Gameplay and level geometry are unchanged.

The custom shell loads gzip-compressed, base64-encoded game.wasm and game.pck from pack.js using DecompressionStream. It works under file URLs as well as static hosting. The export glue embeds audio worklets for file URLs and skips service worker registration there. No cross-origin isolation is required. Keep the runtime license and credits with the export.

track0.webp, track3.webp and track8.webp are frames from the WebGL build. To update the game, export both engine and pack from the same Godot release, update the bundle and file sizes in index.html, and verify the launch, controls and close flow.
