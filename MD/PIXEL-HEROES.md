# Pixel-art heroes (v22l, test)

A second way to draw the player: hand-built pixel art, one sprite per job and sex. Turned on with **Settings > Graphic > Pixel hero** (`S.pxHero`, default off), so it can be compared with the code-drawn hero (`drawHero8`, `UI-UX.md` §28).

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
- Sprite buffer 48 × 64; feet on row 60. Parts are masks (`mEll`, `mRect`, `mPoly`, `mOr`, `mSub`) filled by `paint` (rim light from the top-left, shade toward the bottom-right) or `sphere`, then a selective outline (`outline`: each edge pixel takes the neighbour ramp's `ol` colour).
- Views: S = per-job front function (`beginner`, `fighter`, `ranger2`, `caster`, `support`); SE = `seR`; E = `sideR`; NE = `backR(…,1)`; N = `backR`. **SW, W, NW are SE, E, NE mirrored** (so the weapon swaps hands there). `spec(job,sex)` holds the parts used by the non-front views.
- `dir` 0–7 = S, SE, E, NE, N, NW, W, SW (the same order as the hero sheet rows / `c.f8`).
- Walk: 4 frames (`WS` for S / SE / N / NE, `WE` side step for E / W), one cycle per `TAU` of `c.phase`. Idle blinks for 0.14 s every 4 s.
- Attacks (`ATK`): poses are written once as side-view angles and projected per view (`VW`, `pj`). Hand-placed overrides: the Ranger's level bow in S / N (`rangerFB`) and the Beginner's front slash (`BEG_S`, `swoosh`). Effects are pixel lists on a 120 × 112 stage (sprite at 36, 26): knife arc, greatsword arc + sparks, arrow, fireball + magic circle, holy halo + healing crosses.
- Frames are cached canvases (`PXH.frame(job,sex,hair,eye,dir,kind,i)`, cache cleared over 600). About 10 ms to build one; `drawHeroPx` builds one more frame of the current look per drawn frame so turning and attacking do not stall.

## Game state → frame (`drawHeroPx`)
| State | Frame |
|---|---|
| melee wind-up (`physCast`) | attack key 0 |
| casting a spell | attack key 1 for Spellcaster / Supporter (circle / halo), key 0 for others |
| walking | walk frame |
| attack / cast flash (`poseT`, 0.36 s) | the job's attack keys played through in proportion to their timings |
| sitting, hurt, idle | idle (blink) |
| dead | idle, tipped over by the old death rotation (`heroDeath()` is false while Pixel hero is on) |

Scale: one sprite pixel = `HERO_K × PX_K` (3.6) hero-frame units, so the pixel hero stands about as tall as the code-drawn one. Shadow 13 × 2.6 sprite px.

## Not done yet
- The character creator preview still shows the code-drawn hero.
- No own sit, hurt or death poses; no skin or outfit colour choices.
- Other players and NPCs still use the chibi.
