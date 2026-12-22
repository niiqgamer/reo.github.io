# Sera in 3D: concept sample

A concept sample (not in the game) of the Archetype Helper Sera as a low-poly 3D character that walks and idles
like a town NPC. She is built and animated entirely in code: no model file, no textures, no libraries.

- `index.html`: the preview page. Open it directly. Drag to turn, wheel or pinch to zoom, tap her to make her wave.
  The small window shows her with the town camera (2:1 isometric) at the size of a town NPC (about 68 px tall).
- `sera3d.js`: the character. `const s = SERA3D(canvas); s.step(dt); s.draw();`
- `sera-3d.gif`: idle, a three-leg stroll, a wave. `reference-vs-3d.png`: the reference picture, then stand, walk and wave.

How it works
- **Mesh:** about 4302 flat-shaded triangles from lofted rings, pointed strands and two cloth grids. 1 unit = 100 px of the
  reference; she faces +z. Colours are in `C`, the skeleton in `JOINT`, body rings in `TORSO`, the hairline in `EDGE`.
- **Face:** painted on a small canvas (`paintFace`: gaze, blink, happy eyes, brow, mouth) and projected onto the head.
- **Motion:** two-bone IK for arms and legs. In the walk the planted foot stays put on the ground (`gait`), the heel lifts
  and the hips and chest turn against each other. Poses (`IDLE`, `WALK`, `WAVE`, `CHARM`, `BOW`) are blended, with
  breathing, weight shift, looking around and blinking on top.
- **Cloth and hair:** the coat, over-layer, ponytail, pendant and earrings are simulated, and the legs push the coat out.
- **Modes:** `setMode("auto" | "walk" | "stand")`, `act("wave" | "charm" | "bow")`. Auto strolls three legs, stops, then gestures.
- **Rendering:** WebGL2 with one shadow map; the crystal lights her hand and face. One `step` costs about 1 ms of CPU.

Porting note: the game draws with canvas 2D. She could be baked to 8-direction sprite frames at load, or drawn live on a
small off-screen WebGL canvas that is copied into the town each frame.
