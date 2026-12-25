# Loading & Cut Scenes

> Part of the REO docs.

## Rule

Assets load in the background. The player only sees a loading screen when something they asked for needs an asset that is not ready yet. Gameplay is never paused for background loading.

## When loading may appear

| Moment | Behavior |
|---|---|
| Game start | Loading screen until the starting map’s ground and (v25u, landscape) the tablet are ready (“Loading Gadolinium…”) |
| Change map (portal, return to town) | Ready neighbors are instant. If not ready: loading screen with progress, then fade and travel |
| Cut scene (e.g. crystal scene) | Required maps are prepared first; the dialog opens when ready (“Preparing scene…”) |
| Anything else | Background only. No loading screen |

## How it works

- Each map has a **ground texture** (the expensive asset). It is built in **slices of about 4 ms per frame** in the background, so gameplay keeps running. Low-poly and Origami builds yield by pixels done (v26e), so a wide ground chunk gives the frame back as often as a small sprite.
- **Worker (v28e).** Low-poly and Origami builds pack their meshes as plain data and post one job to a Web Worker (`TA.bake`, `TA.wk`). The worker's code is the source text of `TA.pure`, so there is one copy of it and the game stays one file; nothing inside `TA.pure` may use the DOM or a game global. A build step that yields `"wait"` makes `pumpJobs` give the frame back at once. The worker rests `TA.wk.rest` ms after every 8 ms of work while the player is playing, and not at all while a loading screen waits. No worker, an error, or 20 s of silence: the same code runs in slices on the game loop.
- **Ready-made maps (v28i).** A map and style listed in `BAKED` (`index.html`) is loaded as pictures from `images/maps/baked/` instead of being built: `TA.loadBaked` fetches the ground chunks and one sprite sheet, opens at most two at a time (off the main thread on the web) and pastes them. See below.
- While someone is waiting (loading screen visible), the build budget rises to about 40 ms per frame.
- After boot, the **neighbor maps** of the current map are prefetched. On phones (Lite mode), only the **current map and the one map ahead** stay in memory (`AHEAD`: Town→01→02→03, and 03→02); every other ground is freed. That keeps phones at about 39 MB for ground textures. Going back one map can show the loading screen for a moment. Desktops keep the neighbors.
- **Map art (v26d):** when an Origami map has to be built on the device (since v28j only as a fallback), its ground takes ~6–7 s (headless test) instead of ~1 s. The map ahead is still built in the background; a neighbour that is not the map ahead shows the loading screen the first time. A finished ground is kept as compressed images, so coming back takes ~1.3 s. A style change makes its own waiter (`art:1`) that only waits for the map the player is on.
- The loading screen shows a title, a progress bar, and a rotating tip. Tips are in both languages.
- **Look (v25r):** every colour is a HUD theme variable, so the screen follows Light / Dim / System: veil `--panel2` (centre) to `--panel` (edges), text `--ink` / `--ink2`, bar track `--slotb`, bar fill solid `--accent` (no gradient).
- **Runner (v25r):** the player's own character (current look, gear and hero style) runs at the end of the bar. `drawLoader(dt)` draws it on `#ldHero` every frame while the loader is visible; the bar, the % and the runner share one eased value (`ldP`). It uses the walk frames, played faster and leaning 7° forward. With `prefers-reduced-motion` it stands still and only moves along with the bar.
- **Tablet warm-up (v25u):** at game start, once the map is ready, `tabWarm()` lifts the tablet behind the loading screen, steps through the lift animation by hand (10 poses) and shows every page for 2 frames, without sound. A waiter with its own `_gp` keeps the loader up; it starts no page after 6 s. The veil is solid meanwhile (`#loader.warm`): it is made of stacked see-through layers, because behind a truly opaque one the browser skips drawing the tablet. Keys are ignored while `tabWarming` is true. A new tablet page is covered as soon as it is in `TAB_LIST`.
- Clicks are blocked only while the loading screen is visible.

## Ready-made maps (v28i)

**Every map in Origami** (the town since v28i, the ten fields since v28j). Art Deco and Low-poly are still built on the device.

- **Make them:** `node map-bake.js` (all in its `LIST`), `node map-bake.js town:origami` (one), `node map-bake.js --check` (which are out of date). Then `cp index.html MD/index.html`. It runs the normal builder in headless Chromium, so there is no second copy of the art code. Needs Playwright.
- **When:** after any change to the `TA` art code, to a listed map's layout, or to an origami palette.
- **Two sets per map:** `lite` for phones (ground scale 1, sprites 1.25x) and `full` for computers (1.25, sprites 2x). WebP quality 0.8. A map is 2.0–2.8 MB (`lite`) or 3.0–4.1 MB (`full`); all 11 maps are 66 MB in the repository.
- **File names** hold a hash (`town-origami-lite-<hash>-0.webp` …, `-s` = sprite sheet), so an old picture in a browser cache is never mixed with a new game version.
- **Falls back to the normal build** when: a file is missing or broken, nothing arrives for 15 s, or the layout fingerprint (`TA.sig`: tiles, buildings, props) differs from the one in `BAKED`. A change to the drawing code alone is not noticed by the game, only by `--check`.
- To add a map: add `[id, style]` to `LIST` in `map-bake.js` and run it. `TA.noBake=true` turns the pictures off for a test.

## Helper API (prototype)

- `whenReady(maps, callback, labelKey)` — run callback when those maps are ready; shows the loader only if needed.
- `cutscene(maps, fn)` — same as whenReady, labelled as a cut scene.
- `queueBuild(map, priority)` — schedule background building.

## Open questions

1. In production, which assets are streamed: sprite atlases per map, monster sprites, audio?
2. Should the loader show a tip about the current map (e.g. Field 02 recommended CP 900)?
