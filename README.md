# webgl-portfolio-sandbox

> **Educational Purpose Only** — A local WebGL learning sandbox built to study modern interactive 3D web architecture, custom GLSL shaders, and scroll-driven WebGL scenes.
> Use this repo to learn how single-canvas WebGL experiences are structured and rebuild the techniques with your own assets.

<p align="center">
  <img src="./shots2/01.png" alt="WebGL Sandbox — Chromatic Glass Cards & Particle Spine" width="420" />
  <img src="./shots2/02.png" alt="WebGL Sandbox — Project Showcase" width="420" />
</p>

---

## How to Run Locally

This codebase requires **no build step** (no `npm install`, no bundler). It runs on Python 3's standard library.

```sh
git clone https://github.com/pavanjoshi914/activetheory-sandbox.git
cd activetheory-sandbox
python3 serve.py
```

Open **http://127.0.0.1:8770/** in your browser (or pass a custom port: `python3 serve.py 8080`).

### Why `serve.py` instead of `python3 -m http.server`?
- **SPA fallback**: Routes like `/work/...` and `/about` fall back to `index.html`.
- **HTTP `206` Range requests**: Required for streaming `.mp4` video textures and project previews.
- **High connection backlog (`256`) + HTTP/1.1**: Prevents browser request bursts (workers, shaders, KTX2 textures, geometry) from hitting socket resets.
- **MIME types**: Serves `.wasm`, `.bin`, `.vs`, and `.fs` with proper headers.

### Optional: Regenerate CMS Data & Preview Videos
To customize the sandbox content in `build_sandbox.py` (requires `ffmpeg` and `Pillow`):

```sh
python3 build_sandbox.py
```

### Troubleshooting
- **Port already in use:** Pass a different port number: `python3 serve.py 8080`
- **Black screen or slow FPS:** Ensure hardware acceleration / WebGL 2 is enabled in your browser settings.
- **Stale assets after editing:** Hard-refresh (`Cmd+Shift+R` / `Ctrl+Shift+R`) in your browser.

---

## How Modern WebGL Websites Like This Are Made

Sites like this feel completely different from traditional websites because **the entire viewport is a single 60 fps WebGL canvas**, while HTML/CSS is only used as a thin accessible overlay for navigation and links.

Here is a breakdown of the architecture and techniques you can study in this repo and apply to your own projects:

### 1. Single-Canvas Architecture + Scroll Choreography
- Instead of navigating between separate HTML pages, **one WebGL renderer** stays alive across the entire session.
- Scrolling does not move a normal document — it updates a damped progress value (`0 → 1`) that drives camera splines, shader uniforms, and 3D card transforms (`FXScroll` / `ScrollController` in this codebase).
- **How to build it yourself:** Use **Lenis** for smooth scroll inertia + **GSAP ScrollTrigger** (or a simple `lerp` loop) driving your Three.js camera and shader uniforms.

### 2. Data-Driven Scene Authoring (`site/assets/data/uil.*.json`)
- Hardcoding thousands of camera positions, lighting tweaks, and animation curves in JS slows down design iteration.
- This engine stores **2,593 scene parameters** in JSON (`uil.*.json`) edited live in an in-browser GUI.
- **How to build it yourself:** Attach **lil-gui**, **Tweakpane**, or **Leva** to your Three.js uniforms and camera rigs during development, then export the tuned values to JSON.

### 3. Modular GLSL Shader Pipeline (`site/assets/shaders/compiled.vs`)
- Complex visuals are built from **small, composable GLSL chunks** (348 `.vs`/`.fs` chunks in `compiled.vs`, assembled at runtime with `#require`-style includes).
- **Key shader effects to study:**
  - **Refractive / Iridescent Glass Cards:** Sample the background render target with UV offsets per RGB channel (**chromatic aberration**) + normal/noise distortion + Fresnel edge glow.
  - **Video-as-Texture (`reel-texture.mp4`):** Feed an HTML5 `<video>` directly into a `VideoTexture` uniform to drive dynamic lighting, reflections, and background energy without expensive real-time raytracing.
  - **Post-Processing (`Nuke` / `UnrealBloom`):** Layer selective bloom, lens streaks, and tone mapping on top of the main pass.

### 4. GPU Particles & Fluid Simulation
- Rendering tens of thousands of particles at 60 fps requires moving physics to the GPU (**GPGPU** via ping-pong Framebuffer Objects / `InstancedMesh`).
- Cursor movement feeds a lightweight 2D velocity field (`MouseFluid`) so particles react organically to pointer motion.
- **How to build it yourself:** Use Three.js `GPUComputationRenderer` (or custom FBO ping-pong passes) + curl noise in the vertex shader.

### 5. Crisp Text in 3D Space (MSDF Fonts)
- Standard canvas text blurs when zoomed or tilted in 3D.
- Look at `site/assets/fonts/` — WebGL text uses **Multi-channel Signed Distance Fields (MSDF)** (`.png` atlas + `.json` glyph metrics) so typography stays razor-sharp at any angle or shader distortion.
- **How to build it yourself:** Use **`troika-three-text`** (automatic SDF text in Three.js) or **`msdf-bmfont-xml`**.

### 6. Non-Blocking Asset Pipeline (Web Workers + Compression)
- Heavy 3D sites stay fast by decoding assets **off the main thread**:
  - **Geometry:** **Draco** compressed `.bin`/`.glb` meshes decoded in a Web Worker (`_draco`).
  - **Textures:** **KTX2 / Basis Universal** GPU-compressed textures (`basis_transcoder.wasm`) that upload straight to VRAM at a fraction of PNG/JPG memory.

---

## Recommended Open-Source Stack to Build Your Own

If you want to build an original site with this level of craft without a proprietary engine:

| Layer | Open-Source Tooling |
|---|---|
| **3D / WebGL** | **Three.js**, **React Three Fiber**, or **OGL** (lightweight) |
| **Post-Processing** | `postprocessing` (`pmndrs/postprocessing`) |
| **Smooth Scroll** | **Lenis** + **GSAP ScrollTrigger** |
| **3D Text** | `troika-three-text` |
| **Live Tuning GUI** | **Tweakpane** or **lil-gui** |
| **3D Modeling & Baking** | **Blender** → `.glb` (Draco + KTX2 via `gltf-transform`) |

---

## Codebase Map

```text
├── serve.py                    # Local HTTP/1.1 server (SPA fallback + video Range support)
├── build_sandbox.py            # Generates local CMS JSON + title-card preview videos
├── STUDY.md                    # Detailed reverse-engineering notes & class map
├── NOTICE-LEARNING-SANDBOX.md  # Educational sandbox notice
├── source/                     # Separated, readable study modules (JS, shaders, etc.)
└── site/
    ├── index.html              # Shell + VIDEO_PREVIEWS map
    ├── cms/                    # Local JSON data (projects.json, contact.json, metadata.json)
    └── assets/
        ├── js/                 # Bundled runtime, Web Workers, Draco/Basis decoders
        ├── shaders/compiled.vs # 348 GLSL vertex & fragment shader chunks
        ├── data/uil.*.json     # Scene camera, tween & layout parameters
        ├── fonts/              # Web fonts + MSDF .json/.png atlases
        ├── geometry/           # Compressed 3D meshes
        ├── images/             # Textures & PBR maps
        └── video/              # Background reel textures & project previews
```

For a deeper technical teardown of the boot sequence and internal class hierarchy, see [`STUDY.md`](./STUDY.md).
