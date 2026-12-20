# Origami Gadolinium — concept sample

A concept sample (not in the game yet) showing Gadolinium's scenery as folded origami paper with visible paper
grain, at in-game scale and in the game's isometric 2:1 projection (tile 64 × 32). Like the Low-poly sample, the
town keeps its current space-colony buildings and layout; only the art style changes. Buildings, props and lamps
are read from the game's own town map (`m.B`, `m.statics`, tile types), so everything stands where it stands in the game.

- `gadolinium-origami-sample.png` — the sample (1800 × 1250, camera centred on tile (39, 39), same framing as the other samples).
- `compare-4-styles.png` — current town / Art Deco / Low-poly / Origami in a 2 × 2 grid.
- `detail-paper-grain.png` — 2× close-ups (Guild hall, crystal lantern) to show the paper tooth, fibres and fold lines.
- `lp3d.js` — the triangle mesh helpers from the Low-poly sample (projection, prisms, cones, shards).
- `paper3d.js` — the paper renderer: z-buffer at 2× supersampling, a soft sun shadow map, point lights, and paper
  shading: fibre / tooth noise anchored to each surface (so the grain sits on the paper, not on the screen),
  light and dark lines where two facets meet at a fold, a light raw edge where one sheet overlaps another,
  contact shading in corners, and lantern paper that glows with its fibres showing.
- `oriA.js` — folded-paper builders: pre-creased ground squares (waterbomb-base relief), kraft road strips with a
  centre crease, a pleated rosette plaza, the crystal as a folded paper lantern on a masu-box plinth, pleated
  walls with folded window flaps, hipped and saw-tooth roofs, pleated domes, origami pines, paper rockets,
  pleated fan dishes, Miura-fold solar panels, paper lanterns on poles, kiosks with pleated awnings, and cranes.
- `sceneA.js`, `sceneOA.js`, `sceneOA2.js` — sprite helpers (heroes drawn as die-cut paper standees) and the palette steps;
  `sceneOF.js` — the final scene (`SCENE_OF`).
- `render.js` — re-renders the PNG: `node render.js` (Playwright + Chromium). Sprite outfits are random, so a re-render differs slightly.

Design: late-afternoon light on a paper diorama. The crystal is a paper lantern lit from inside and is the
lightest mass in the picture; its light pools over the pleated plaza and steps darker toward the rim. The
ground is dusty-rose washi laid as overlapping pre-creased squares, with the tooth and long fibres visible at
normal size. Buildings are ivory paper with indigo, teal and vermilion accents.

Porting note: like the Low-poly style, this would be rendered once at load into ground chunks and building
caches with shadows and grain baked in; only glows, lamps and sprites would be drawn live. A full-frame render
here takes about 11 s (most of it the grain and contact shading), so it cannot run per frame, and the baked
caches would need the memory budget checked.
