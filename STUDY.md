# activetheory.net: study copy and code map

**Purpose:** local learning copy of https://activetheory.net/ recovered with REA (CDP page inspection, captured script export)
plus a recorded network list. Content and code belong to Active Theory; no license was found.
Study only. Do not publish it or pass it off as your own work. Rebuild the techniques with your own assets.

Run: `python3 serve.py` then open http://127.0.0.1:8768/  (SPA fallback, Range support for video, no cache).

## Status
- **Boots and runs:** loader completes, home scene renders (logo, jellyfish, particles), 0 console errors, 0 failed requests.
  Mirror = 249+ files, ~227 MB, including all 65 project preview videos. Verified by headless Chrome screenshots (`re/after3.png`).
- Only 2 paths the code asks for are absent on the live server too (`assets/images/lab.gif`, `assets/images/pbr/damaged_road_normal.jpg`); the app tolerates both.
- Not verified: scrolling through Work / About / Contact and the audio player. Those load more assets on demand; rerun `bash re/crawl.sh` after scrolling to fill gaps.

## What caused the stall (lessons for mirroring a worker-heavy site)
1. **Web Workers hide their requests.** The page's network log never showed `assets/js/hydra/hydra-thread.js` or the geometry `.bin` / `.ktx2` textures the workers fetch, so a capture of the page missed them. Watching the *local server's* 404 log is what exposed them (`re/crawl.sh` automates it: load page, collect 404s, fetch from live site, repeat).
2. **Dev server limits looked like app bugs.** Python's default listen backlog of 5 reset bursts of parallel requests ("Failed to fetch ... could not be decoded"). `serve.py` now uses backlog 256 and HTTP/1.1.
3. The loader percentage ("/64", later "/77") is real progress: it waits on four signals (`FXScroll/firstScene`, `ContactUI/ready`, `NavUI/ready`, GPU+World ready), and those only fire after every scene asset has loaded.

## Boot order (read in this order)
1. `index.html` inline script: sets `_CACHE_`, preloads `assets/js/app.<cache>.js`; `modules.<cache>.js` is only `window._MODULES_=true` + RNG.
2. `Main` -> `Container` -> `loadView()`: `AssetLoader` loads `shaders` + `uil` (`window.ASSETS`: automerge, cbor-x, firebase-*, basis_transcoder, qrious, uil json, `shaders/compiled.vs`), shows `LoaderView` (text percentage + `LoaderGLUI` shader bars).
3. `Initializer3D.createWorld()`, `CMSData.ready()` (fetches metadata/contact/projects JSON from storage.googleapis.com `cms/*-dev.json`), then `World.init()` and `ViewController` (the entry point).
4. Loader finishes only after 4 signals: `FXScroll/firstScene`, `ContactUI/ready`, `NavUI/ready`, and `GPU.ready()+World.ready()`.

## File map
```
site/index.html                 shell; VIDEO_PREVIEWS map (project preview mp4s)
site/assets/js/app.*.js         whole app: Hydra framework + page classes
site/assets/data/uil.*.json     2,593 scene parameters (camera, tweens, layouts) edited in their "UIL" tool
site/assets/shaders/compiled.vs 348 GLSL chunks keyed {@}Name.fs/.vs{@}, parsed by Shaders.parse
site/assets/js/lib/             basis_transcoder (KTX2/Basis), _draco (geometry), firebase, automerge, cbor-x, qrious
site/assets/fonts/              NB Architekt (Regular/Bold/Light + Neue) woff2/otf + SDF .json/.png for WebGL text
site/assets/video/              reel.mp4, reel-texture.mp4 (used as a video texture in the home shader), previews/ (65)
site/cms/*.json                 snapshot of the CMS JSON (projects, contact, metadata); the live app fetches its own copy
re/                             REA captures (inspect.json, scripts/ manifest), network.json, probe scripts
```

## Class map (app.js, grouped)
- **Framework "Hydra":** Hydra, Utils, Render, Timer, Events, Device, Component, Model, Data, Assets, AssetLoader, Element/HydraObject (DOM), CSSTransition, FrameTween/MathTween/TweenManager, Router/PushState, AppState (+Operators, StateArray, DerivedState), Thread.
- **3D engine:** RenderManager, Renderer(s), Nuke/NukePass (post FX), Shader/ShaderVariants, FXScene/FXLayer/FXStencil, FXScroll/ScrollController (scroll-driven scenes), Camera, Raycaster, InstanceMesh/MeshBatch, GLTFLoader, DracoThread, Ktx2Transcoder, Antimatter (GPU particles), Fluid/MouseFluid, Proton (particles), UnrealBloom/HydraBloom/HydraLensStreak, VolumetricLight, Lighting/LitMaterial/PBRShader, VideoTexture.
- **UI:** GLUI* (WebGL UI/text/SDF fonts), UI3D, UIL* (in-browser editor panels for live-tuning scenes: only used by their dev build).
- **Site:** Home (JellyInstancer, HexagonGrid, Home*Shader, LogoParticle), Work/WorkItem(s)/WorkDetail*, About, Contact/ContactUI, Footer, NavUI, ChatUI/InteractAI (GPT/Assistant), MusicPlayerDOM, CookieBanner, CleanRoom*, Tree*, Tube*, Spine*.
- **Multiplayer/XR extras:** GameCenter*, Multiplayer*, Physical*Sync, XR*/VR*/AR*.

## What to learn from it
- Scroll-driven single-canvas site: one WebGL renderer, scenes switch via `FXScroll`, all DOM is overlay.
- Scene authoring is data (`uil.json`) not code: camera paths, tweens and layouts are JSON keyed `CAMERA_Element_<n>_<scene>...`.
- Shader chunks bundled into one text file and assembled at runtime (`#require`-style chunks), with per-page variants (`setShaderVariant`).
- Video-as-texture (`reel-texture.mp4`) drives home visuals; text rendered with MSDF fonts in WebGL.
