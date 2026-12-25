# AI-Droid (v28a)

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

**All 15 rare earths can be dug up (v28a).** % per tile, `DIG` in `index.html` (just before `REFINE_CH`) is the only table: change a number there and the droid, the Map Info window (Item Drop tab) follow. ⚠ **Provisional:** NIIQ will tune these numbers in a later round. The wiki keeps its own copy of `DIG`.

| Map | Rare earths | Refine Ore | Gadolinium Ore | Any find |
|---|---|---|---|---|
| Field 01 | Ce 1% · La 0.5% | 0.8% | 8% | 10.3% |
| Field 02 | Ce 1.2% · La 0.8% · Pr 0.3% | 0.8% | 8% | 11.1% |
| Field 03 | Ce 1% · La 1% · Pr 0.5% · Nd 0.15% | 0.8% | 8% | 11.4% |
| Phosphor Mire | Ce 1% · Pr 0.6% · Eu 0.3% · Tb 0.15% | 0.9% | 8% | 10.9% |
| Magnetic Highlands | Pr 0.6% · Nd 0.5% · Dy 0.3% · Tb 0.15% | 0.9% | 8% | 10.4% |
| Geosyncline | Nd 0.5% · Er 0.5% · Yb 0.4% · Ho 0.15% | 1% | 8% | 10.6% |
| Ruins | Sm 0.6% · Er 0.5% · Nd 0.5% · Dy 0.3% | 1.1% | 8% | 11.0% |
| Abyssal Trench | Dy 0.5% · Er 0.5% · Yb 0.5% · Ho 0.3% · Tm 0.2% · Lu 0.1% | 1.2% | 8% | 11.3% |
| Ashfall | Nd 0.8% · Sm 0.6% · Pm 0.4% · Eu 0.3% | 1.3% | 8% | 11.4% |
| Promethium Hollow | Pm 0.8% · Eu 0.5% · Sm 0.5% · Tb 0.5% · Ho 0.5% · Tm 0.5% · Lu 0.5% | 1.4% | 8% | 13.2% |

| Symbol | No. | Item | ID | Sell | Dug in |
|---|---|---|---|---|---|
| **La** | 57 | Lanthanum Ore / แร่แลนทานัม | `mat_lanth` | 60 | Field 01, Field 02, Field 03 |
| **Ce** | 58 | Cerium Ore / แร่ซีเรียม | `mat_ceri` | 45 | Field 01, Field 02, Field 03, Phosphor Mire |
| **Pr** | 59 | Praseodymium Ore / แร่เพรซีโอดิเมียม | `mat_prase` | 110 | Field 02, Field 03, Phosphor Mire, Magnetic Highlands |
| **Nd** | 60 | Neodymium Ore / แร่นีโอดิเมียม | `mat_neodym` | 280 | Field 03, Magnetic Highlands, Geosyncline, Ruins, Ashfall |
| **Pm** | 61 | Promethium Ore / แร่โพรมีเทียม | `mat_prometh` | 400 | Ashfall, Promethium Hollow |
| **Sm** | 62 | Samarium Ore / แร่ซาแมเรียม | `mat_samar` | 320 | Ruins, Ashfall, Promethium Hollow |
| **Eu** | 63 | Europium Ore / แร่ยูโรเพียม | `mat_europ` | 360 | Phosphor Mire, Ashfall, Promethium Hollow |
| **Gd** | 64 | Gadolinium Ore / แร่แกโดลิเนียม | `mat_ore` | quest item | every field |
| **Tb** | 65 | Terbium Ore / แร่เทอร์เบียม | `mat_terb` | 370 | Phosphor Mire, Magnetic Highlands, Promethium Hollow |
| **Dy** | 66 | Dysprosium Ore / แร่ดิสโพรเซียม | `mat_dyspro` | 330 | Magnetic Highlands, Ruins, Abyssal Trench |
| **Ho** | 67 | Holmium Ore / แร่โฮลเมียม | `mat_holm` | 340 | Geosyncline, Abyssal Trench, Promethium Hollow |
| **Er** | 68 | Erbium Ore / แร่เออร์เบียม | `mat_erbium` | 220 | Geosyncline, Ruins, Abyssal Trench |
| **Tm** | 69 | Thulium Ore / แร่ทูเลียม | `mat_thul` | 380 | Abyssal Trench, Promethium Hollow |
| **Yb** | 70 | Ytterbium Ore / แร่อิตเทอร์เบียม | `mat_ytterb` | 240 | Geosyncline, Abyssal Trench |
| **Lu** | 71 | Lutetium Ore / แร่ลูทีเทียม | `mat_lutet` | 390 | Abyssal Trench, Promethium Hollow |

The 15 are the lanthanides La to Lu without yttrium and scandium (scandium is the quest crystal of Field 03). Ore icons carry the element symbol (`RE15`).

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
