# AI-Droid (v27f)

The player's assistant: a small REO disc with a glowing manta-shaped halo. It floats beside the player all the time. Since v27d it has two jobs, **Dig** and **Setup a tent**; it does not talk or give tips. Only the player's own droid is drawn; other players in town have none.

Code: the `DROID` module in `index.html` (just before `drawChibi`), also at `__reo.DROID`.

## Position and size
| Rule | Value |
|---|---|
| Side | Always the player's **right on screen**, whichever way the player faces |
| Size | Wing span = `SIZE` (**1**) x head size, so it is as wide as the head (NIIQ; first built at 0.5). The light around it is extra |
| Head size and middle height | `HEAD`, in world px at `CHAR_K` 1.6, hair and hat included: SD 38 / 83, Chibi 57 / 73, Painted 34 / 82, Pixel 40 / 90. Measure again if a hero style is resized |
| Distance | Disc centre at (0.55 + 0.55 x `SIZE`) x head + 5 px from the player's middle, so the wings stay clear of the face |
| Following | Eases after the player, at most 6 px behind; jumps along on a teleport or map change; comes down when the player sits |
| Drawing order | Right after the player, so whatever hides the player hides the droid |

## Motion
Bobs 3 px, drifts, beats its wings (faster while walking) and leans into the walk. The halo turns to the side the player faces; **the disc never mirrors**, so "REO" stays readable. A small shadow follows on the ground. With reduced motion on, only following, turning and leaning remain.

## Menu (v27d)
Right-click the AI-Droid (phones: long-press about 0.55 s). The same works on the drill and on the tent. While it is working, the player's own right-click menu also has **Call the AI-Droid back**, in case it is off screen.

| State | Items |
|---|---|
| Beside the player | Dig (greyed out in town) · Setup a tent |
| Digging | Stop digging · Setup a tent. The header counts ore and tiles |
| Tent up | Go in and rest / Leave the tent · Change design and colours · Decorate the tent (*Soon*) · Pack up the tent |

It does one job at a time. A job is not saved: after a reload or a map change the droid is back at the player's side.

## Dig (v27d)
- **Fields only.** The wings wrap into a drill (tinted by the halo colour, 1.6 x the droid's size), and the droid pecks up and down, shivers and throws up soil. Name tag: **"{player}'s AI-Droid (Digging)"**.
- **Never random:** it digs tile by tile along a row of `ROW` (8) tiles, steps to the next row and digs back. A block is 13 rows (`ROWS` 6 on each side of the first one). Blocked tiles and tiles within 2 of a portal are skipped. When the block is done, or the player is more than `FAR` (14) tiles from where it began, a new block starts next to the player.
- One tile takes `DIG_T` (4 s) plus about 0.5 s to move, so about 800 tiles per hour. At most one ore per tile:

| Map | Gadolinium Ore | Refine Ore | Neodymium | Samarium | Promethium |
|---|---|---|---|---|---|
| Field 01-03 | 15% | 0.8% | | | |
| Path to the Geosyncline | 12% | 1% | 0.5% | | |
| Road to the Ruins | 12% | 1% | | 0.5% | |
| Ashfall Ruins | 10% | 1.2% | 0.8% | 0.6% | 0.4% |

- Ore goes straight into the bag and counts for quests. A full bag, death or a map change ends the job.
- **Sound (v27f):** NIIQ's recorded drill loop while it drills, silent between tiles, softer from 4 tiles away and silent at 14 (`AUDIO.md` §3.1).
- Works while the player walks, fights or uses Idle, **only with the game open**; offline Idle gives no digging ore.

## Setup a tent (v27d)
- The window `WIN.tent` picks one of **3 designs** (Hex Dome, Twin Arch, Petal) and one of **8 colour sets**. Saved as `S.tentKind` and `S.tentCol`; both can also be changed while the tent stands.
- **No one-colour tents (NIIQ):** each set in `TENT_COL` has six colours: `a` `b` `c` fabric panels, `f` frame, `d` door, `t` trim and ground skirt. Metal stays grey. Sets: Aurora, Sakura, Forest, Sunset, Ocean, Desert, Candy, Midnight. To add one: a row in `TENT_COL` and `tn_c_<id>` in three languages.
- **Size (v27e, NIIQ):** about the small white dome house in town: 135-147 px wide and about 100 px high at zoom 1, on 3 x 3 tiles. `TU` (0.26) is the one scale for the picture, shadow, light and click area; `TR` (blocked radius) and `DOOR` (where the player stands to go in) go with it. It was 0.5 in v27d, twice the dome.
- The halo spins and grows into the tent on the nearest free spot (radius `TR` 1.45 tiles, away from NPCs, portals, monsters and the town arrival point); the disc stays on the peak. Works in town and in the fields. The tent's tiles are blocked while it stands and freed when it is packed up.
- **Rest:** click the tent. The player goes in (hidden), the windows light up, HP and SP recover **6x** faster (`REST_REGEN`; sitting is 3x) and monsters do not notice the player. Not possible within 4 s of fighting; going in stops Idle. Walking, attacking, casting, dodging or clicking the tent again leads out.
- More than 18 tiles away, the droid packs the tent up and comes back.
- **Later:** an inside to decorate.

## Halo colour
Settings > Graphic > AI-Droid halo. Saved as `S.droidHalo`; unknown values fall back to `white`.

`white` (default), `blue`, `mint`, `green`, `gold`, `red`, `pink`, `purple`. To add one: a row in `COL` (one RGB value) and `halo_<id>` in `D.en` / `D.th` / `D.jp`. The dark and pale tones are worked out from that value. The colour changes the wings, tail, gems and light; the disc keeps its own colours.

## Art
- Source: `modular/ai-droid/AI-Droid-Halo.png` (white halo). `AI-Droid-Halo-Blue.png` is not used by the game.
- `node modular/slice-droid.js` writes `modular/ai-droid/parts/droid.webp` (halo, disc, gems) and prints `DROID_ART`; paste the table into `DROID` if it changed.
- `node modular/slice-droid-fx.js` cuts `AI-Droid-Halo-to-Drill.gif` into `parts/drill.webp` (5 wrapping frames, 8 turning frames) and `AI-Droid-TENT.png` into `parts/tent0-2.webp`, and prints `DRILL_ART`, `DRILL_LEN` and `TENT_ART`. The colour zones of the tents are the shapes in `TENTS` in that script. These sheets load the first time the menu is opened.
- `tint()` uses blend modes only, because reading pixels back is blocked when the game is opened from `file://`. Finished pictures are kept per colour and screen size (at most 6).
