---
name: remotion-3d-lite
description: "Make short 3D videos with Remotion, @remotion/three and React Three Fiber on machines with only 4 GB of RAM. It sets up a Remotion project, writes low-poly scenes from basic geometries, and renders at 720p with the strict memory settings (--concurrency=1 --gl=angle, no shadows, no post-processing, max one light). Use it for any '3D video', 'three.js video', 'Remotion render' or '3D animation' request where memory is tight, or when the user asks for a 3D version of an idea."
---

# Remotion 3D Lite

Short 3D videos on a 4 GB RAM machine: **project → scene → stills → render**. Everything is React components rendering `<ThreeCanvas>` frames through Remotion's `useCurrentFrame()`. The look is deliberately simple: flat-shaded low-poly shapes, one light, no shadows, no post-processing — clean and stylized rather than realistic.

## Hard rules (4 GB RAM — never break these)

These exist because a 4 GB machine crashes or swaps on anything heavier. Treat every one as a blocker, not a suggestion:

1. **Low-poly basic geometries only.** `boxGeometry`, `sphereGeometry` (low `widthSegments`/`heightSegments`, ≤ 16), `cylinderGeometry`, `coneGeometry`, `torusGeometry`, `planeGeometry`, `tetrahedronGeometry`, `octahedronGeometry`. No GLTF/GLB/OBJ models, no external `.hdr` environments, no texture files over ~256 px, no `Draco`/`KTX2` loaders. Procedural materials only (`meshStandardMaterial` with flat colors, `meshBasicMaterial` for unlit).
2. **No shadows.** Never set `castShadow`, `receiveShadow`, `shadow-mapSize`, or a `<directionalLight castShadow>`. The default is unshadowed; do not "just enable" soft shadows for one scene.
3. **No post-processing and no bloom.** No `@react-three/postprocessing`, no `EffectComposer`, no `Bloom`, `SSAO`, `DOF`, `ToneMapping` effects, no `gl.toneMapping` beyond the default, no `<Environment>` presets (they load and decode large HDRs). Fog via `<fog>` / `<fogExp2>` is fine — it is cheap.
4. **Max 1 light source.** Exactly one light per scene: one `<ambientLight>` *or* one `<directionalLight>`/`<pointLight>`. If a second light seems needed, raise ambient intensity or change material color instead. No `hemisphereLight` stacked on top of another light.
5. **720p output.** Render at `1280x720` (`--scale` or composition `width`/`height`). Never render 1080p on this machine; if the user asks, explain the RAM limit and offer 720p (it is fine for YouTube/social).
6. **Render flags are mandatory:** `npx remotion render <entry> <comp-id> out/video.mp4 --concurrency=1 --gl=angle`. `--concurrency=1` keeps only one frame's WebGL context alive; `--gl=angle` uses the hardware-friendly ANGLE backend instead of SwiftShader (which is much slower and hungrier). Never raise concurrency, never drop `--gl=angle`, never add `--codec=prores` or image-sequence exports unless asked (they write huge files).
7. **One `<ThreeCanvas>` per composition.** Do not mount multiple canvases or conditionally remount them mid-render — each context costs memory. Swap scene contents inside the canvas instead.
8. **Pixel ratio fixed at 1.** `<ThreeCanvas dpr={1}>` (or `devicePixelRatio` props kept at 1). Retina `dpr={2}` quadruples the framebuffer and will OOM.
9. **Geometry count stays small:** aim ≤ 40 meshes per scene, reuse geometry instances (`useMemo`) instead of creating geometry per frame. Animate with transforms (position/rotation/scale), never by rebuilding geometry or materials each frame.
10. **Verify, don't assume.** You can't watch playback: render stills (`npx remotion still`) at a few frames and look at them before the full render. If a render dies with OOM or the renderer hangs, first suspect a broken rule above (a loaded model, a second light, `dpr`, shadows) before blaming the machine.

## Stage 1: Check the environment (once per project)

- Confirm Node ≥ 18 and ffmpeg (`node -v`, `ffmpeg -version`). Remotion needs both.
- Confirm free RAM before rendering: on Windows `Get-CimInstance Win32_OperatingSystem | Select-Object FreePhysicalMemory`; on Linux `free -m`. If under ~1 GB free, close other work first — the render will fail otherwise.
- If no Remotion project exists yet, scaffold one in the project folder: `npx create-video@latest --template hello-world <folder>` (or `npm create video@latest`). Then install the 3D packages: `npm i three @react-three/fiber @remotion/three` plus `@types/three` as a dev dependency. Pin `three` to the version `@react-three/fiber` peer-supports if npm warns.
- Project layout: `src/Root.tsx` registers compositions, `src/Scene*.tsx` holds the 3D scene, `remotion.config.ts` sets defaults. Composition size: `width: 1280, height: 720, fps: 30`.

## Stage 2: Write the scene

1. **Composition:** a `Composition` in `Root.tsx` with `durationInFrames`, `fps: 30`, `1280x720`, and a component that renders the scene.
2. **Canvas:** `<ThreeCanvas width={1280} height={720} dpr={1} camera={{ position: [0, 1.5, 6], fov: 45 }}>`. Never let the canvas exceed 720p.
3. **Animation:** drive everything from `useCurrentFrame()` + `interpolate()` / `spring()` from Remotion. Example: `const x = interpolate(frame, [0, 90], [-4, 4], { extrapolateRight: 'clamp' })`. The scene must be a pure function of the frame — no `useFrame` delta accumulation, no `requestAnimationFrame`, no physics simulation stepping on wall-clock time (R3F's `useFrame` runs per rendered frame, which is fine only if it just reads `frame`; prefer computing transforms directly from `useCurrentFrame()`).
4. **Materials/light:** one light (`<ambientLight intensity={0.9} />` for flat day, or one `<directionalLight position={[5, 8, 3]} intensity={1.2} />` for shape-defining light) + `meshStandardMaterial` with `flatShading` and solid colors, or `meshBasicMaterial` for a fully flat look. Set `<color attach="background" args={['#0f172a']} />` instead of an environment map.
5. **Cheap depth:** `<fog attach="fog" args={['#0f172a', 12, 40]} />` reads as atmosphere at zero memory cost.
6. **Text/overlays:** keep DOM text *outside* the canvas (regular absolutely-positioned divs over the `ThreeCanvas`) — Remotion renders DOM text crisper than any in-scene text geometry, and text geometry adds meshes.

## Stage 3: Still check (before the long render)

- `npx remotion still <entry> <comp-id> stills/frame-0.png --frame=0 --gl=angle --concurrency=1`
- Pull 3-5 frames across the timeline (`--frame` at start/middle/end and on any event cue) and look at them: subject in frame, camera not clipping through geometry, no black canvas (a black canvas means the GL backend failed — re-check `--gl=angle`), text readable.
- Send the stills to the user with a one-line summary, then render without waiting.

## Stage 4: Render

- Always: `npx remotion render <entry> <comp-id> out/video.mp4 --concurrency=1 --gl=angle`
- Run it in the background and check progress periodically; a 720p low-poly render on 4 GB should stay in the range of a few seconds per frame — if it crawls, a heavy asset (big texture, model, second canvas) slipped in.
- **Resume works:** finished chunks are cached; re-run the same command after an interruption.
- To change one scene: edit the component, re-render only the affected frame range with `--frames=a-b`, then re-run the full render (it reuses cached frames).
- If the machine still OOMs: lower `durationInFrames` per chunk and render in `--frames` segments, then concat with ffmpeg (`ffmpeg -i part%d.mp4 -c copy out.mp4`). Do not raise resolution or concurrency to go faster.

## Stage 5: Verify and deliver

- `ffprobe out/video.mp4`: expect `1280x720`, 30 fps, h264, duration ≈ `durationInFrames / 30` s (±0.1 s).
- Extract 3-4 frames (`ffmpeg -ss <t> -i out/video.mp4 -frames:v 1 f.jpg`) and confirm they match the stills.
- Deliver with: resolution/duration, a couple of lines on the scene, and an offer of tweaks (frame numbers or scene params). Note the 4 GB rules that shaped the look, so future edits don't break them.

## Project map

- `remotion.config.ts`: set `Config.setVideoImageFormat('jpeg')` and `Config.setOverwriteOutput(true)`; keep defaults otherwise.
- `src/Root.tsx`: `<Composition>` registration — id, `1280x720`, `fps: 30`, `durationInFrames`.
- `src/Scene.tsx`: the `ThreeCanvas` + lights + meshes; every transform derived from `useCurrentFrame()`.
- Remotion CLI flags reference: `--concurrency=1` (RAM), `--gl=angle` (GPU backend), `--frames=a-b` (partial render), `--scale` (leave at 1), `still` subcommand (single frame).

---
*Remotion 3D Lite. Built for 4 GB machines: one light, low-poly only, 720p, `--concurrency=1 --gl=angle`.*
