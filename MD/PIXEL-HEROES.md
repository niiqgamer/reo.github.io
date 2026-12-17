# Pixel-art heroes (v22l, test; sit / hit / death v22m)

Hand-built pixel art, one sprite per job and sex. **Since v24e it is the only player look** (the Pixel hero switch, the code-drawn hero and the sprite sheets were removed), and the 12 other players in town are drawn with it too (`c.px` = their look: job, sex, hair / eye or `null` for the job's own colours, and their costumes `cos`; set in town setup, every third wears the wings). NPCs keep the chibi.

## Jobs and looks
Outfit and hairstyle are fixed by the job (`S.arch` → sprite job: `spellcaster` → `caster`, `supporter` → `support`).

| Job | Colour | Male | Female | Weapon |
|---|---|---|---|---|
| Beginner | blue | short brown hair, blue cap | brown twin tails | knife + buckler |
| Fighter | red | open helm, red plume | helm, auburn ponytail | two-handed greatsword, red cape |
| Ranger | green | swept brown hair, feathered cap | blond braid | longbow, quiver, green cape |
| Spellcaster | purple | silver hair, wizard hat, long robe | pink long hair, short robe | crystal staff |
| Supporter | yellow | short blond hair, halo crown, white robe | blond long hair, halo crown | mace, gold stole |

**Colours:** with the **My character** look, the creator's hair colour (`APP_HAIR`, 3 tones → a 5-tone ramp) and eye colour (`APP_EYE`) replace the job's own (`HR()` / `EY()` in the module). With **Male** / **Female** (or Classic) the job's own colours are used with that sex. Skin and outfit colours do not change.

## Drawing (`PXH` module in `index.html`)
- Sprite buffer 48 × 64 design grid; feet on row 60. **v23g: rasterised at `R` = 2** (a 96 × 128 buffer). All art code still uses 48 × 64 coordinates. Masks (`mEll`, `mPoly`, `mRect`, `sphere`) are sampled on the fine grid, so curves and diagonals are twice as smooth, and the edge and outer outlines are 1 fine pixel thick (half the old width). Shading bands keep their 48-grid widths (`run` returns runs in 48-grid pixels). Single pixels (`px`, `line`: eyes, mouths, trims, highlights) stay 2 × 2 blocks; `I(x,y)` reads the centre of a 48-grid pixel, `J` indexes the fine grid. `remap` (sit / hit), `rotPix` (death) and `stageC` work on the fine grid; effect lists stay in 48-grid pixels. `R` = 3 was tried and rejected: little visible gain for 2.5× the build time.
- **Faces on the fine grid (v23h).** Eyes, nose, mouth, blush and the female lash wings are drawn with fine pixels (`fpx`, `bmp`: bitmaps written for `R` = 2, `.` leaves the pixel) instead of 2 × 2 blocks. Eye bitmap keys: `o` lash, `h` catch-light, `w` white, `k` pupil, `d` / `m` / `l` iris tones from `EY()` (`eyeKey`). Front: `EYE_L` / `EYE_R` (8 × 8 fine px, arched lash, 2 × 2 catch-light top-left and a small one bottom-right on both eyes), shut eyes `EYE_SHUT`. SE / SW: far eye `SEFAR` (6 wide) + near eye `EYE_R`. E / W profile: `SIDE_E`. Nose = 2 fine px (`skin.s` over `skin.d`), mouth = 4 fine px of `mc` with a 2 px lip (`lipOf(mc)`) under it, blush = a 4 + 2 px patch per cheek (`BLUSH`).
- Parts are masks (`mEll`, `mRect`, `mPoly`, `mOr`, `mSub`) filled by `paint` (rim light from the top-left, shade toward the bottom-right) or `sphere`, then a selective outline (`outline`: each edge pixel takes the neighbour ramp's `ol` colour).
- Views: S = per-job front function (`beginner`, `fighter`, `ranger2`, `caster`, `support`); SE = `seR`; E = `sideR`; NE = `backR(…,1)`; N = `backR`. **SW, W, NW are SE, E, NE mirrored** (so the weapon swaps hands there). `spec(job,sex)` holds the parts used by the non-front views.
- `dir` 0–7 = S, SE, E, NE, N, NW, W, SW (the same order as the hero sheet rows / `c.f8`).
- Walk: 4 frames (`WS` for S / SE / N / NE, `WE` side step for E / W), one cycle per `TAU` of `c.phase`. Idle blinks for 0.14 s every 4 s.
- Attacks (`ATK`): poses are written once as side-view angles and projected per view (`VW`, `pj`). Hand-placed overrides: the Ranger's level bow in S / N (`rangerFB`) and the Beginner's front slash (`BEG_S`, `swoosh`). Effects are pixel lists on a 120 × 112 stage (sprite at 36, 26; the stage canvas is 240 × 224 at `R` = 2): knife arc, greatsword arc + sparks, arrow, fireball + magic circle, holy halo + healing crosses.
- Frames are cached canvases (`PXH.frame(job,sex,hair,eye,dir,kind,i,ng)`). **v24e:** each frame is cropped to its pixels (`ox`, `oy` = offset in the stage) and drawn with `PXH.blit(g, frame, X0, Y0, p)`; the cache keeps the 900 most recently used frames. `ng` (no gear) hides the job's own weapon so a weapon costume can be drawn instead (only the Spellcaster staff so far). Other players build at most 2 new frames (hero or wings) per drawn frame; until theirs are ready they show their idle frame. About 6 ms to build one at `R` = 2 (masks scan only their bounding box); `drawHeroPx` builds one more frame of the current look per drawn frame so turning and attacking do not stall.

## Game state → frame (`drawHeroPx`)
| State | Frame |
|---|---|
| melee wind-up (`physCast`) | attack key 0 |
| casting a spell | attack key 1 for Spellcaster / Supporter (circle / halo), key 0 for others |
| walking | walk frame |
| attack / cast flash (`poseT` over `poseD`, 0.36 s; Beginner basic swing 0.22 s, keys 50 / 75 / 95 / 80 ms) | the job's attack keys played through in proportion to their timings. The Beginner's list has two swings (v24i): keys 0–3 are the **Hit** (blue-white downward chop) and keys 4–7 the **Slash** (v24j dash thrust: `s_wind` 70 ms knife drawn back, `s_thrust` 90 ms arm straight ahead with a gold spear streak from the knife tip (front view: a burst at the hand, the spear coming at the viewer), `s_hold` 100 ms shorter streak, `s_rest` 80 ms = 0.34 s; `spearPx`); `player.slash` picks the Slash keys. Other players always play the Hit |
| hurt (`hurtT`, 0.4 s) | `hit` 0 for the first 0.12 s (white flash on the light pixels, red hit sparks), then `hit` 1 (recoil) |
| sitting | `sit` (blinks too) |
| idle | idle (blink) |
| dead (time since `dieAt`) | `die` 0 hit (red flash) 0–0.15 s → 1 knees 0.15–0.4 → 2 falling (45°) 0.4–0.55 → 5 / 4 lying + dust 0.55–0.85 → 3 lying. `heroDeath()` is always true, so the old tipped-over rotation is not used |

**How sit, hit and death are drawn (v22m).** They reuse the standing body: `XF` is a pixel remap run on the finished body just before the outer outline, so the new shape gets a clean outline.
- `sitXF(side)`: the body drops 9 px (11 px side view) from the hip line (row 40). Front / back views fold the legs into a lap that widens toward the knees; the side view pushes the knees 8 px forward. Eyes stay open.
- `hitXF(side,L)`: side views lean the upper body back up to `L` px (3 on the flash frame, 2 on the recoil), front / back views hunch 1 px and sway; eyes shut.
- Death frames 2–5 are the side view (eyes shut) rotated about the feet (`rotPix`: 45°, then 90° onto its back, head toward the back), slid back 6 / 14 px and set on row 60. Directions S to N fall with the head to the left, NW / W / SW to the right. The shadow stretches under the body (28 sprite px wide).

Scale: one 48-grid sprite pixel = `HERO_K × PX_K` (3.6) hero-frame units (one fine pixel = half that), so the pixel hero stands as tall as the old code-drawn hero did. Shadow 13 × 2.6 sprite px.

## Costume wings (`PXW`, v24d) and the costume test sheet
The pixel style won the test, so the wings are drawn in the game by the `PXW` module in `index.html` (worn from the Wings costume slot, `EQUIPMENT-SLOTS.md` §7). `costume-wings.html` still compares it with the SVG style; it takes `PXH` and `PXW` from `index.html` (`python3 hero-poses-sync.py`; re-run it after any `PXH` / `PXW` change).
- **In the game (`drawHeroPx`):** while `cosOn("wing")`, `PXW.frame(dir, flap frame, bob)` gives a layer drawn before the hero frame and one drawn after it, both placed from the sprite's (0,0). bob = -1 on walk frames 1 / 3, +9 (+11 in E / W) when sitting or kneeling (`die` 1); no wings on the lying death frames. Flap frame = (time × 0.55 + seed) mod 1 × 8; `o.still` uses frame 2; `o.noWing` (head portraits) skips them. About 13 ms to build a frame; frames are cached (cleared over 160) and `wingWarm` builds one more per drawn frame (all 8 directions × 8 frames for the current bob) so turning does not stall.
- **Geometry** (48-grid px): a flat wing per side, root on the shoulder blade (row 33, 3 px out, 2.5 px back). Three feather tiers fan out from the wing bone (11 long, 9 middle, 7 short coverts), a white band over the feather roots, a gold horn on the inner edge, and a gold 4-point star on the back (seen in NE / N / NW only).
- **Views:** the wing plane turns with the facing (psi) and sweeps back by beta = 18° (+50° toward the side views, so E / W show the wing spread backward instead of edge-on). Far parts sit higher on screen (tilt 0.35). A feather (pixel) or the part of a wing (SVG, clipped) nearer than the body (depth 3.5 + 3·|sin psi|) is drawn over the hero, the rest behind it. In back views (NE / N / NW) the back faces the camera, so the whole of both wings is drawn over the hero (`zb` = −∞): the roots and the long feathers of the far wing lie over the cape and clothes and never show gaps of cape between them (v24h). A held weapon costume in these views is behind the body, so it stays behind the wings.
- **Flap:** one beat every 1.8 s: the wing rotates ±14° about its root and its sweep changes ±9°; the long and middle tiers trail by a little. Pixel: 8 frames per beat, cached per direction / frame / walk bob. SVG: every frame.
- **Pixel style (`PXW`):** fine grid (R = 2) like the hero, each layer cropped to its pixels, ramp `#ffffff / #eceef9 / #d0d2e8 / #a6a8cc`, lavender lines between feathers (`#9a9cc4`), outer outline `#34324f`, gold ramp from `PXH` (`P.gold`).
- **SVG style:** one SVG per tier (gradient fills, 0.3 px lavender strokes, a quill line per feather) drawn through the same matrix; `images/costume/wings-white.svg` is the front view of the pair.

- **v24g NE / NW:** the wing plane is turned 25° toward the back view (`WBK`) in these two views, so the near wing spreads out beside the body instead of folding over the back and looking hidden.

## Frost Crystal Staff costume (`PXS`, v24f; test sheet `costume-staff.html`)
A weapon costume for the Spellcaster, sold in the Shop since v24f (`EQUIPMENT-SLOTS.md` §7): an ice-crystal staff as tall as the character (shaft rows 6–55, tip to row 63, crystal head up to row −27 and shards above it), after NIIQ's reference.
- Renderer `PXS` in `index.html` (copied into the sheet by `costume-sync.py`): pixel polygons on the fine grid, ice ramp `#ffffff / #d8eeff / #a4ccff / #6f98ec / #4a62c6`, lavender facets, silver ribbon and blades, outline `#1c2862`. Faceted gems are lit from the top-left with a white ridge.
- Placed on the column where the job's staff stands: x 13 (S, SE, NW), 30 (E), 35 (NE, N, SW), 18 (W); the walk moves it with the hand (bob, left-arm swing or side sway). Side views narrow the crescent blades to half width, diagonal views to 0.8.
- Two layers: the shaft, ribbon, lower guard and tip behind the hero (so the hand grips over it), the collar, crescent blades, big crystal, side crystals, shards and sparkles in front. The job's own staff is hidden with `PXH.frame(..., ng)`.
- 6 frames (about 7 fps): the 8 shards bob, the 7 sparkles twinkle, a glint runs up the big crystal, the ribbon turns. About 4 ms to build a frame; `PXS.frame(dir, fi, dy)` keeps the 240 most recently used.
- **In the game (v24f):** `drawHeroPx` draws it when the worn weapon costume's `job` matches the hero's job: back layer behind the hero (after the back wing), front layer after the front wing. `dy` = `PXH.hand(dir, "walk", i)` while walking, +9 (+11 for E / W) when sitting or kneeling, 0 otherwise; hidden on the lying death frames.
- **Attack and cast poses:** with `ng` the attack code (`atkG` for S / SE / NE / N, `atkDraw` for E) skips the wooden staff and records where the hand holds it (`frame.wpn` = hand point on the stage, angle, length scale, in front or behind; mirrored for W-side views). `PXS.held` then draws the whole staff gripped at shaft row 30 and turned to that angle, so it swings with the spell. The caster's spell flash starts at the crystal head (40 px along the staff instead of 16.5).
- The player pre-builds the staff frames it needs (one per drawn frame); other players share the 2-builds-per-frame budget.

## Not done yet
- Sit, hurt and death are remaps, not hand-drawn poses; robes sit as a wide kneel. No skin or outfit colour choices.
- NPCs still use the chibi.
