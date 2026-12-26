# AI-Droid (v28s)

The player's assistant: a small REO disc with a glowing manta-shaped halo. It floats beside the player all the time. Since v27d it has two jobs, **Dig** and **Setup a tent**, and since v28b it also **combines ore shards**. Since v28r it has a card on the screen, its own page in the tablet, a **model version**, and VIP players can send **AI-Agents** to other maps. It does not talk or give tips. Only the player's own droid is drawn; other players in town have none.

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
Right-click the AI-Droid (phones: long-press about 0.55 s). A right-click or long-press on its card opens the same menu; a plain click on the card opens the AI-Droid page (v28s). The same works on the drill and on the tent. While it is working, the player's own right-click menu also has **Call the AI-Droid back**, in case it is off screen.

| State | Items |
|---|---|
| Beside the player | Dig (greyed out in town) · Setup a tent · Combine shards |
| Digging | Stop digging · Setup a tent · Combine shards. The header counts finds and tiles |
| Tent up | Go in and rest / Leave the tent · Change design and colours · Decorate the tent (*Soon*) · Pack up the tent · Combine shards |

It does one job at a time. A job is not saved: after a reload or a map change the droid is back at the player's side.

## Card and page (v28r, NIIQ)
- **Card** (`#drc`, `DROID.card()`): right of the character card, smaller than it: round picture, name, Model Ver., a bar with the progress to the next version in %, and what it is doing (Following / Digging · finds / Tent is up). **A click opens the AI-Droid page (v28s, NIIQ)**, which has every action of the menu; a second click closes it. In portrait, and in landscape under 840 px wide (`.nar`), it sits under the character card.
- **Page** (`WIN.droid`, `DROID.pageWin()`): the tablet tab between Idle Settings and Settings; a window from the menu on phones. Two tabs (`DROID.tab`): **Work & Agents** (version and progress, the menu's actions from `acts()`, the AI-Agents) and **Combine shards**.

## Model version (v28r)
`S.droid = {v, xp, lic, ag}`. Every tile dug by the AI-Droid or an agent gives 1 point. Version `v` needs `20 + 6 × v` tiles (`verNeed`), up to version 100 (`VMAX`). With the droid alone at about 800 tiles an hour: version 50 after about 8,300 tiles (10 hours), version 100 after about 31,700 (40 hours). ⚠ **Provisional:** NIIQ set only what versions 50 and 100 unlock; how the version rises and these numbers are a first proposal. Test button: Settings > Other > AI-Droid +10 Ver.

## AI-Agents (v28r, NIIQ, VIP only)
| Agent | How to get it |
|---|---|
| 1 | Comes with the AI-Droid (version 1) |
| 2 | License from version 50: 300 Tokens |
| 3 | License from version 100: 600 Tokens |

- So a version 100 AI-Droid works with 3 agents. **Only the one AI-Droid floats beside the player**; agents are never drawn. ⚠ The Token prices (`AG_LIC`) are provisional.
- A VIP player sends each agent to **any field already visited** (not the town), wherever the player is. Several agents may work on the same map.
- An agent digs 1 tile every 4.5 s (`AG_T`), the same speed as the AI-Droid, with the `DIG` table of its map. Finds go straight into the bag.
- Agents keep working through map changes and death, and their job is saved. They work **only with the game open**. Without VIP they pause and go on when VIP is back. A full bag ends the job of the agent that found something.

## Dig (v27d)
- **Fields only.** The wings wrap into a drill (tinted by the halo colour, 1.6 x the droid's size), and the droid pecks up and down, shivers and throws up soil. Name tag: **"{player}'s AI-Droid (Digging)"**.
- **Never random:** it digs tile by tile along a row of `ROW` (8) tiles, steps to the next row and digs back. A block is 13 rows (`ROWS` 6 on each side of the first one). Blocked tiles and tiles within 2 of a portal are skipped.
- **It does not follow while it digs (v28r, NIIQ).** The player can fight anywhere on the same map. When a block is done the next one follows in a square spiral around the tile where it was sent (`blocks()`), until the whole map is dug; then it starts again. **Changing maps stops everything** and brings it back to the player, with a message.
- One tile takes `DIG_T` (4 s) plus about 0.5 s to move, so about 800 tiles per hour. At most one find per tile:

**All 15 rare earths can be dug up (v28a), as shards and as full ore (v28b, NIIQ).** `DIG` in `index.html` (just before `REFINE_CH`) is the only table: every rare earth is `[shard %, full ore %]` per tile, Refine Ore is one number. The droid and the Map Info window (Item Drop tab) read it through `digList(map)`. Ten shards make one full ore, so `[5, .5]` is worth 1% of full ore; that keeps the value of v28a, only the finds are more frequent. **v28o (NIIQ): Promethium is the rarest of the 15**, as its text says: it has the lowest total digging chance and the lowest monster chances. Keep it below Lutetium and Thulium when tuning. ⚠ **Provisional:** NIIQ will tune these numbers in a later round. The wiki keeps its own copy of `DIG`.

| Map | Rare earths, shard / full ore | Gadolinium | Refine Ore | Any find |
|---|---|---|---|---|
| Field 01 | Cerium 5% / 0.5% · Lanthanum 2.5% / 0.25% | 10% / 7% | 0.8% | 26.1% |
| Field 02 | Cerium 6% / 0.6% · Lanthanum 4% / 0.4% · Praseodymium 1.5% / 0.15% | 10% / 7% | 0.8% | 30.4% |
| Field 03 | Cerium 5% / 0.5% · Lanthanum 5% / 0.5% · Praseodymium 2.5% / 0.25% · Neodymium 0.8% / 0.1% | 10% / 7% | 0.8% | 32.4% |
| Phosphor Mire | Cerium 5% / 0.5% · Praseodymium 3% / 0.3% · Europium 1.5% / 0.15% · Terbium 0.8% / 0.1% | 10% / 7% | 0.9% | 29.2% |
| Magnetic Highlands | Praseodymium 3% / 0.3% · Neodymium 2.5% / 0.25% · Dysprosium 1.5% / 0.15% · Terbium 0.8% / 0.1% | 10% / 7% | 0.9% | 26.5% |
| Geosyncline | Neodymium 2.5% / 0.25% · Erbium 2.5% / 0.25% · Ytterbium 2% / 0.2% · Holmium 0.8% / 0.1% | 10% / 7% | 1% | 26.6% |
| Ruins | Samarium 3% / 0.3% · Erbium 2.5% / 0.25% · Neodymium 2.5% / 0.25% · Dysprosium 1.5% / 0.15% | 10% / 7% | 1.1% | 28.6% |
| Abyssal Trench | Dysprosium 2.5% / 0.25% · Erbium 2.5% / 0.25% · Ytterbium 2.5% / 0.25% · Holmium 1.5% / 0.15% · Thulium 1% / 0.1% · Lutetium 0.5% / 0.05% | 10% / 7% | 1.2% | 29.8% |
| Ashfall | Neodymium 4% / 0.4% · Samarium 3% / 0.3% · Promethium 0.5% / 0.05% · Europium 1.5% / 0.15% | 10% / 7% | 1.3% | 28.2% |
| Promethium Hollow | Promethium 1.5% / 0.15% · Europium 2.5% / 0.25% · Samarium 2.5% / 0.25% · Terbium 2.5% / 0.25% · Holmium 2.5% / 0.25% · Thulium 2.5% / 0.25% · Lutetium 2.5% / 0.25% | 10% / 7% | 1.4% | 36.6% |

| Rare earth | Full ore / shard ID | Sell, ore / shard | Picture | Dug in |
|---|---|---|---|---|
| Lanthanum / แลนทานัม | `mat_lanth` / `mat_lanth_s` | 60 / 5 | cream stacked plates | Field 01, Field 02, Field 03 |
| Cerium / ซีเรียม | `mat_ceri` / `mat_ceri_s` | 45 / 4 | amber nugget | Field 01, Field 02, Field 03, Phosphor Mire |
| Praseodymium / เพรซีโอดิเมียม | `mat_prase` / `mat_prase_s` | 110 / 9 | leaf-green blades | Field 02, Field 03, Phosphor Mire, Magnetic Highlands |
| Neodymium / นีโอดิเมียม | `mat_neodym` / `mat_neodym_s` | 280 / 22 | violet cubes | Field 03, Magnetic Highlands, Geosyncline, Ruins, Ashfall |
| Promethium / โพรมีเทียม | `mat_prometh` / `mat_prometh_s` | 400 / 32 | glowing mint column | Ashfall, Promethium Hollow |
| Samarium / ซาแมเรียม | `mat_samar` / `mat_samar_s` | 320 / 26 | bronze double pyramids | Ruins, Ashfall, Promethium Hollow |
| Europium / ยูโรเพียม | `mat_europ` / `mat_europ_s` | 360 / 29 | red spike star | Phosphor Mire, Ashfall, Promethium Hollow |
| Gadolinium / แกโดลิเนียม | `mat_ore` / `mat_ore_s` | quest item | pale lavender columns | every field |
| Terbium / เทอร์เบียม | `mat_terb` / `mat_terb_s` | 370 / 30 | emerald crystals in a geode | Phosphor Mire, Magnetic Highlands, Promethium Hollow |
| Dysprosium / ดิสโพรเซียม | `mat_dyspro` / `mat_dyspro_s` | 330 / 26 | yellow needles | Magnetic Highlands, Ruins, Abyssal Trench |
| Holmium / โฮลเมียม | `mat_holm` / `mat_holm_s` | 340 / 27 | orange round grapes | Geosyncline, Abyssal Trench, Promethium Hollow |
| Erbium / เออร์เบียม | `mat_erbium` / `mat_erbium_s` | 220 / 18 | pink cut gem | Geosyncline, Ruins, Abyssal Trench |
| Thulium / ทูเลียม | `mat_thul` / `mat_thul_s` | 380 / 30 | blue crossed crystals | Abyssal Trench, Promethium Hollow |
| Ytterbium / อิตเทอร์เบียม | `mat_ytterb` / `mat_ytterb_s` | 240 / 19 | icy six-sided plate with rings | Geosyncline, Abyssal Trench |
| Lutetium / ลูทีเทียม | `mat_lutet` / `mat_lutet_s` | 390 / 31 | purple twelve-sided ball | Abyssal Trench, Promethium Hollow |

**Full names, no symbols (v28b, NIIQ):** items, lists and icons never show the element symbol or number. So every ore has its own colour (`REC`) and its own crystal shape, and its shard is a broken piece of that shape.

**Pictures (v28f, NIIQ):** all 30 are NIIQ's paintings, one file per element in `modular/items/rare_earth_minerals/` (left = shard, right = full ore). `python3 modular/slice-ores.py` cuts them into `images/items/<id>.webp` and `<id>_s.webp` (192 px, used by the game and `REO-Wiki.md`) and replaces the copies inside `wiki.html`. To change one, replace its painting and run the script again. The drawings of v28b (`oreArt`) are gone.

The 15 are the lanthanides, lanthanum to lutetium, without yttrium and scandium (scandium is the quest crystal of Field 03).

- Ore goes straight into the bag and counts for quests. A full bag, death or a map change ends the job.
- **Sound (v27f):** NIIQ's recorded drill loop while it drills, silent between tiles, softer from 4 tiles away and silent at 14 (`AUDIO.md` §3.1).
- Works while the player walks, fights or uses Idle, at any distance on the same map, **only with the game open**; offline Idle gives no digging ore.

## Combine shards (v28b)
- **Part of the AI-Droid page (v28s, NIIQ):** the second tab of the page, no window of its own. The menu item **Combine shards** opens the page on that tab. The tab shows how many full ores are ready. One row per rare earth with its shard, its full ore, the count out of 10 (`FUSE_N`) and a button that combines as many as possible; **Combine all** does every kind at once.
- Ten shards of one kind make one full ore. No fee, no failure. It works everywhere, also while the droid digs or a tent is up.
- The shards are taken first, so a stack that is used up frees its slot. With a full bag and no slot freed, nothing is taken and the usual "bag is full" message shows.
- Shards are made from `RE15` right after `ITEMDB`: id + `_s`, name and text in three languages, price = 8% of the full ore, so ten shards sell for less than the ore they make. The Gadolinium shard is a quest item like its ore; only the **full** ore counts for Ore Delivery.

## Setup a tent (v27d)
- The window `WIN.tent` picks one of **3 designs** (Hex Dome, Twin Arch, Petal) and one of **8 colour sets**. Saved as `S.tentKind` and `S.tentCol`; both can also be changed while the tent stands.
- **No one-colour tents (NIIQ):** each set in `TENT_COL` has six colours: `a` `b` `c` fabric panels, `f` frame, `d` door, `t` trim and ground skirt. Metal stays grey. Sets: Aurora, Sakura, Forest, Sunset, Ocean, Desert, Candy, Midnight. To add one: a row in `TENT_COL` and `tn_c_<id>` in three languages.
- **Size (v27e, NIIQ):** about the small white dome house in town: 135-147 px wide and about 100 px high at zoom 1, on 3 x 3 tiles. `TU` (0.26) is the one scale for the picture, shadow, light and click area; `TR` (blocked radius) and `DOOR` (where the player stands to go in) go with it. It was 0.5 in v27d, twice the dome.
- The halo spins and grows into the tent on the nearest free spot (radius `TR` 1.45 tiles, away from NPCs, portals, monsters and the town arrival point); the disc stays on the peak. Works in town and in the fields. The tent's tiles are blocked while it stands and freed when it is packed up.
- **Rest:** click the tent. The player goes in (hidden), the windows light up, HP and SP recover **6x** faster (`REST_REGEN`; sitting is 3x) and monsters do not notice the player. Not possible within 4 s of fighting; going in stops Idle. Walking, attacking, casting, dodging or clicking the tent again leads out.
- More than 18 tiles (`FAR` + 4) away, the droid packs the tent up and comes back.
- **Later:** an inside to decorate.

## Halo colour
Settings > Graphic > AI-Droid halo. Saved as `S.droidHalo`; unknown values fall back to `white`.

`white` (default), `blue`, `mint`, `green`, `gold`, `red`, `pink`, `purple`. To add one: a row in `COL` (one RGB value) and `halo_<id>` in `D.en` / `D.th` / `D.jp`. The dark and pale tones are worked out from that value. The colour changes the wings, tail, gems and light; the disc keeps its own colours.

## Outline (v28d, NIIQ)
The droid has a crisp dark line around it, like the heroes, so it does not sink into the ground on any map. `outlined()` stamps the shape of a layer in a circle, fills it with one colour and puts the layer on top; it is part of the finished picture, so it costs nothing per frame.

| Part | Width (sheet px) | Colour |
|---|---|---|
| Wings and tail | `LINE` 11 (about 1.1 world px beside the player) | `lineCol`: a very dark tone of the halo colour |
| Disc | `LINE_DISC` 7 | dark brown `#2a1c14` |
| Drill | `LINE_DRILL` 8 | same as the wings |

The halo's light starts outside the line, which keeps the shape readable on dark maps too. The tents have no added line.

## Art
- Source: `modular/ai-droid/AI-Droid-Halo.png` (white halo). `AI-Droid-Halo-Blue.png` is not used by the game.
- `node modular/slice-droid.js` writes `modular/ai-droid/parts/droid.webp` (halo, disc, gems) and prints `DROID_ART`; paste the table into `DROID` if it changed.
- `node modular/slice-droid-fx.js` cuts `AI-Droid-Halo-to-Drill.gif` into `parts/drill.webp` (5 wrapping frames, 8 turning frames) and `AI-Droid-TENT.png` into `parts/tent0-2.webp`, and prints `DRILL_ART`, `DRILL_LEN` and `TENT_ART`. The colour zones of the tents are the shapes in `TENTS` in that script. These sheets load the first time the menu is opened.
- `tint()` uses blend modes only, because reading pixels back is blocked when the game is opened from `file://`. Finished pictures are kept per colour and screen size (at most 6).
