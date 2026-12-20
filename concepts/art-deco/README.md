# Art Deco Gadolinium — concept sample

A concept sample (not in the game yet) showing Gadolinium's scenery restyled as Art Deco architecture,
at in-game scale and in the game's isometric 2:1 projection (tile 64 × 32), using the real town layout
(plaza R 11.5 with the crystal at (49, 49), 4-tile roads, kiosk ring at r 14.5, lamp rows, Guild 26,26 5×4 …).

- `gadolinium-art-deco-sample.png` — the sample (1800 × 1250, camera centred on tile (39, 39)).
- `gadolinium-current.png` — the current space-colony town, for comparison.
- `lib.js` (iso helpers), `formal.js` (scene renderer + palette `PAL`), `defs_f.js` (building specs, airship).
- `render.js` — re-renders the PNG: `node render.js` (Playwright + Chromium).

Design: one civic axis — crystal → chevron promenade → Guild corner entrance → spire beacon; ivory stone,
brass/gold trim, black granite and jade faience; stepped setbacks, sunburst fans, zig-zag friezes; terrazzo
sunburst plaza; formal parterre lawns; fluted lamps; Deco kiosks; mooring mast with an airship.
Layout changes the sample implies if adopted: a diagonal promenade from the plaza to a chamfered Guild
corner entrance, the Guild door moved to that corner, and the north-east house path rerouted to the road.
The renderer is plain canvas 2D, so its pieces can be ported into `index.html` (`drawBuilding`, ground, props).
