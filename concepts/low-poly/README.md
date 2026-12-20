# Low-poly Gadolinium — concept sample

A concept sample (not in the game yet) showing Gadolinium's scenery in a Low-poly art style, at in-game
scale and in the game's isometric 2:1 projection (tile 64 × 32). Unlike the Art Deco sample, the town keeps
its current space-colony buildings and layout; only the art style changes. Buildings, props and lamps are read
from the game's own town map (`m.B`, `m.statics`, tile types), so everything stands where it stands in the game.

- `gadolinium-low-poly-sample.png` — the sample (1800 × 1250, camera centred on tile (39, 39), same framing as the Art Deco sample).
- `compare-3-styles.png` — current town / Art Deco / Low-poly side by side.
- `lp3d.js` — a small flat-shaded triangle renderer in the game projection: z-buffer at 2× supersampling,
  per-facet shading, a sun shadow map and point lights (crystal, lamps). World x, y in tiles, z in game px.
- `lpA.js` — mesh builders for the town (faceted terrain, road slabs, plaza disc, crystal shards, buildings, props).
- `sceneA.js`, `sceneA2.js` — shared sprite helpers and the dusk palette/lighting; `lpF.js` — the final scene (`SCENE_F`).
- `render.js` — re-renders the PNG: `node render.js` (Playwright + Chromium). Sprite outfits are random, so a re-render differs slightly.

Design: dusk. A low warm sun from the upper left casts long shadows to the lower right. The crystal cluster is
an emissive light source that pools violet light over the plaza and holds the brightest values. The ground is
quiet, low-chroma plum with irregular facets. Roads are lit by lamps. The Guild is the warm second accent
(lit windows, hipped roof). Domes are geodesic, trees are faceted blobs, and small rare-earth crystal clusters
and rocks stand in the open ground.
Porting note: the game draws with canvas 2D every frame. This style would be rendered once at load
(ground chunks and building caches, like `groundGen` / `drawCached`), with shadows baked in. Only the
glow, lamps and sprites would be drawn live. A full-frame render here takes about 2.5 s, which is too slow for every frame.
