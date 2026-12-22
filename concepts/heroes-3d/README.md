# 3D heroes (concept)

Trial of the REO heroes as real 3D models, in the same soft anime look as `concepts/painted-heroes/`. Asked for by NIIQ ("ลองแบบ 3D หน่อยได้ป่ะ"). **Not in the game.** `index.html`, the wiki and the hero docs are unchanged.

Open `index.html` in this folder (works straight from disk). Drag to turn the hero, pick job / sex / move, or move the camera to the face.

## Files
| File | What it does |
| --- | --- |
| `geo.js` | Mesh maker: distance-field solids, lofted sheets, tubes, plates. Everything is generated in code, there are no model files. |
| `look.js` | Shaders (soft toon shading, brush grain, thin brown ink outline) and the painted face texture. |
| `hero.js` | `H3D.build(job, girl)`: skeleton, body, hair, clothes, hats and weapons for the five jobs. |
| `motion.js` | `M3D`: poses with inverse kinematics, `idle` / `run` / `act` for every job, and cloth for capes, skirts and long hair. |
| `ground3d.js` | The small paving and grass stage under the hero. |
| `lib/three.min.js` | Trimmed three.js r188 build (MIT licence, notice at the end of the file). |
| `export.js` | Bakes `img/` and `lineup.jpg`: `node export.js [jobs] [run8] [lineup]`. Needs Playwright and Python with Pillow. |
| `img/town-now.jpg`, `img/town-3d.jpg` | Mock-up made from a real game screenshot; the 3D heroes are pasted in by a test script, not by the game. |

`lib/three.min.js` is made with esbuild from a file that re-exports only the classes used here: `esbuild entry.js --bundle --minify --format=iife --global-name=THREE`.

## Numbers
- 82,000 to 102,000 triangles and 48 to 102 bones per hero. Too heavy for a town full of live 3D players on a phone.
- Cheaper way into the game: bake frames from the model into sprite sheets. `img/run8.webp` is a sample: 12 run frames in 8 directions, 240 × 270 px each, about 0.75 MB for one hero and one move.

## Not done
- Cast, sit, hurt and death poses.
- Character creator options (hair styles, faces, hats), equipped weapons, costumes, wings and staff skins.
- Testing on a real phone, on Safari, and measuring frame rate. Only headless Chromium has been used.
