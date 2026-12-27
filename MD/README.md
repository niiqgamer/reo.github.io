# REO (Rare Earth Online): Docs Index

> Synced with `index.html` v28w. Read `REO-INSTRUCTIONS.md` first; it is the rulebook.

## Core
| File | What it covers |
|---|---|
| REO-INSTRUCTIONS.md | Vision, non-negotiable rules, art direction, UI spec, roadmap |
| STATUS.md | Effect icons and the status row (FPS, ping, online, clock) |
| CORE-LOOP.md | Progression loop, level caps, equipment and CP |
| COMBAT-FORMULAS.md | Stats, damage, elements, monster → player, CP |
| ECONOMY.md | Bytes and Tokens |

## World
| File | What it covers |
|---|---|
| GADOLINIUM.md | Starting town: map, NPCs, starter quest |
| TOWN-ALIEN.md | Town look and NPC placement rules |
| FIELD-01.md | Field 01 (CP 150): monsters, portals, save |
| FIELD-02.md | Field 02 (CP 450): monsters, Elites for every field |
| FIELD-03.md | Field 03 (CP 900): monsters and the Gadolith boss |
| FIELD-MIRE.md | Phosphor Mire (Field 03 east portal, Lv 15+ / CP 1,200+): Lv 16–20 |
| FIELD-HIGHLAND.md | Magnetic Highlands (mire north portal, Lv 20+ / CP 1,600+): Lv 21–25, first map where everything attacks first |
| FIELD-GEOSYNCLINE.md | Path to the Geosyncline (town west gate, Lv 25+ / CP 2,000+): aggressive Earth and Water monsters, skills, drops |
| FIELD-RUINS.md | Road to the Ruins (town south gate, Lv 30+ / CP 3,000+): aggressive Fire monsters, skills, drops |
| FIELD-ABYSS.md | Abyssal Trench (Geosyncline west portal, Lv 35+ / CP 4,500+): Lv 36–40, Water |
| FIELD-ASHFALL.md | Ashfall Ruins (Ruins south portal, Lv 40+ / CP 6,000+, rec. 9,000): fast, far-seeing, ranged and magic Fire monsters, boss Magma Gatekeeper |
| FIELD-HOLLOW.md | Promethium Hollow (Ashfall east portal, Lv 45+ / CP 8,000+): Lv 46–50, best digging map |
| WORLD-MAP.md | World Map, teleport, Map Info, announcements |
| LOADING.md | Loading screens and background asset builds |

## Characters and systems
| File | What it covers |
|---|---|
| MONSTER-ART.md | Painted monsters: files, part cutter, rigs, animation states, sizes |
| JOBS.md | Job tree, Archetype Trial, job change |
| ARCHETYPES.md | Four archetype prototypes: skills, passives, auto stat build |
| QUESTS.md | Quest list, hunts, main chapters, quest items |
| AI-DROID.md | The AI-Droid that floats beside the player: art, size, position, halo colours, card and page, digging, model version, AI-Agents (VIP), the tent |
| IDLE.md | Idle rules, offline rewards, VIP split |
| ITEMS.md | Item types, consumables, sets, rolls, abilities |
| EQUIPMENT-SLOTS.md | The 10 equipment slots and how to add new items |
| ACCOUNTS.md | Login, register, guest, security, save keys |
| AUDIO.md | Generated 8-bit music and sound effects |

## UI and tests
| File | What it covers |
|---|---|
| UI-UX.md | Screen layouts and components (not re-checked line by line) |
| PIXEL-HEROES.md | Hero rendering: painted heroes (v25h, all five archetypes and other players since v25p); default **2.5D SD modular skeletal rig** (`modular-rig.js`, v25a–v25b) with live 14-slot equipment, 4-slot costumes, 10 gender-specific hairstyles (5M+5F), 10 faces, 10 hair/eye colours, 10 skin tones (incl. Metallic Silver), 10 outfit colour pairs, 4 Beginner hats, and 2-sided smooth turn-flip; plus the preserved **Pixel** hero (`PXH` / `PXW` / `PXS` / `PXK` / `PXL` / `PXM`) selectable in Settings → Graphics |
| COMBAT-TEST-REPORT.md | Simulator results and balance evidence (historical) |
| `../costume-wings.html`, `../costume-staff.html`, `../costume-warden.html` | Costume preview sheets (wings: pixel vs SVG; crystal staff; Death Warden set). Re-sync with `python3 costume-sync.py` after any `PXH` / `PXW` / `PXS` / `PXK` / `PXL` / `PXM` change |

## Key numbers (single source)
- Recommended CP: Field 01 **150**, Field 02 **450**, Field 03 **900**, Phosphor Mire **1,300**, Magnetic Highlands **1,600**, Path to the Geosyncline **2,000**, Road to the Ruins **3,000**, Abyssal Trench **5,000**, Ashfall Ruins **9,000**, Promethium Hollow **12,000**.
- Gates (Base Lv / CP): Mire 15 / 1,200; Highlands 20 / 1,600; Geosyncline 25 / 2,000; Ruins 30 / 3,000; Abyssal Trench 35 / 4,500; Ashfall Ruins 40 / 6,000; Hollow 45 / 8,000.
- Levelling maps in order, EXP rule and levelling speed: `CORE-LOOP.md` §3. Digging chances: `DIG` table in `AI-DROID.md`.
- Equipment: 12 gear types (14 worn positions) × 5 rarities × tiers (Beginner Lv 1 and 10; archetypes Lv 10–50 in steps of 10) = **1,320** pieces.
- Save keys: guest `reo.gameState.v2`, accounts `reo.accounts.v1`, session `reo.session.v1` (see ACCOUNTS.md).

## Changes in v28w
- **Origami damage numbers (NIIQ).** A third style in Settings > Graphic > Damage numbers, between Combo and Classic: NIIQ's folded-paper digits and CRITICAL! / OVERLOAD! words in English, Thai and Japanese. Red normal, gold critical, orange Overload, blue weak point, purple damage taken; quick hits stack in rows like Combo. Classic is still the default. New tool `modular/slice-dmgfont.py`. `UI-UX.md` §14a, wiki.

## Changes in v28v
- **The monster HP panel widens for a long name (NIIQ),** so name, level and element stay on one line and the HP bar no longer drops. In portrait it grows to the right, clear of the Chat button. `UI-UX.md` §39.

## Changes in v28u
- **An announcement no longer pushes the monster HP panel down (NIIQ).** The panel stays where it is and the bar shows in the space above it. On phones in landscape the bar is more compact (small type, no icon) so it fits there. `UI-UX.md` §38.

## Changes in v28t
- **FPS, ping, online and clock are inside the minimap panel (NIIQ),** as one row of small icons with a number under the map; it stays when the map is collapsed. The four islands beside the minimap are gone. In portrait the row is 2 × 2, and the character card and minimap moved up to the top edge (32 → 8 px). `STATUS.md` §2, `UI-UX.md` §37.
- **The on-screen quest list is gone (NIIQ).** Quests live only on the tablet's Quests page: **Auto** there walks to the goal. Track / Tracking and the limit of 5 tracked quests went with it (`S.pins`, `qOpen` and `renderQuest` removed; old saves drop them on load). Lumi's hint and the loading tip now point to the tablet. `QUESTS.md`, `UI-UX.md` §37.
- **VIP icon (NIIQ).** While VIP is on, a gold crown stands first in the buff column; click it to read what VIP gives. `STATUS.md` §1.

## Changes in v28s
- **The AI-Droid card opens the tablet (NIIQ).** A click on the card goes straight to the AI-Droid tab (a window in portrait and on phones) instead of the small menu, since the page has the same actions and the agents. The small menu is still on right-click / long-press.
- **Combining shards is inside the AI-Droid page (NIIQ),** as its second tab; the separate window is gone. `AI-DROID.md`, `UI-UX.md` §36.

## Changes in v28r
- **AI-Droid card and tablet tab (NIIQ).** A small card beside the character card shows the AI-Droid, its Model Ver., progress and what it is doing; a click opens the same menu as the AI-Droid itself. My Tablet has an AI-Droid tab, the last one before Settings; the phone and portrait menus have a ninth button. `AI-DROID.md`, `UI-UX.md` §36.
- **It digs on its own (NIIQ).** While digging it no longer follows the player; being on the same map is enough. Changing maps stops it and brings it back.
- **AI-Agents for VIP (NIIQ).** Agents dig on any visited field while the player is elsewhere: 1 from the start, one more license at Model Ver. 50 and one at 100. Only the AI-Droid itself is drawn.
- **Provisional:** how the model version rises (1 point per dug tile, `20 + 6 × version` tiles each) and the license prices (300 and 600 Tokens) wait for NIIQ's numbers.
- On landscape screens under 1,120 px wide the map name and the target panel sit 88 px from the top, clear of the card.

## Changes in v28q
- **Refine rates (NIIQ).** From +10 the chances go down and more Refine Ore is needed: +10/+11 25% → **24%** (3 → 4 ore), +12/+13 17% → **13%** (4 → 5), +14/+15 10% → **7%** (4 → 6), +16/+17 6% → **4%** (5 → 7), +18/+19 3% → **2%** (5 → 8), +20 1% (7 → **10**). +1 to +9 and the rare earths did not change. `ITEMS.md` §3.
- **A success from +15 to +20 is announced to the server (NIIQ),** in the bar at the top and in the System chat. There is no server yet, so only the player sees it. `WORLD-MAP.md` §4.
- Announcements show above an open tablet; they were hidden behind it.

## Changes in v28p
- **Refining only at Captain Veyra, up to +20 (NIIQ).** The Refine button is gone from Item Info. Talking to Veyra opens the new **Refine Forge**: pick a worn or bagged piece, see the chance, the stats before and after, the materials needed and owned and where to get them, and the fee. `UI-UX.md` §35.
- **New rates and materials (NIIQ):** 100 / 70 / 40 / 25 / 17 / 10 / 6 / 3 / 1% in nine steps, with 1 to 7 Refine Ore and, from +4, one rare earth per attempt (all 15 and Gadolinium are used now). It was 1 Refine Ore up to +10 (100 / 70 / 40 / 20%). The fee did not change; a piece still never breaks or drops. `ITEMS.md` §3.
- **New sounds:** the hammer, three successes (+1 to +9, +10 to +19, +20) and a softer failure. Combining shards keeps the old jingle (`fuseok`). `AUDIO.md` §3.
- Veyra's name tag says REFINE; the two old tips (field monsters, auto-hunt) are gone.

## Changes in v28o
- **Promethium is the rarest rare earth (NIIQ).** Its text and price said so, but seven others were harder to get. Digging (shard / ore): Ashfall 2% / 0.2% → **0.5% / 0.05%**, Promethium Hollow 4% / 0.4% → **1.5% / 0.15%**. Monsters (shard / Elite ore): Pyroclast Magus 25% / 12.8% → **3% / 1.6%**, Promethium Colossus 35% / 19.2% → **5% / 3.2%**. Magma Gatekeeper: 2–3 ores every time → **1 ore with a 10% chance** (it respawns every 120 s).
- The boss reward lists (World Map tablet, Map Info) show the chance of a reward that is not certain (`bossLoot`, `bossQty`). `AI-DROID.md`, `ITEMS.md` §4, `ECONOMY.md`.

## Changes in v28n
- **Refine Ore has a painted icon (NIIQ).** The code-drawn brown rock is replaced by NIIQ's painting (`images/items/refine_ore.png`), cut to `refine_ore.webp` (192 px) by `modular/slice-ores.py`; the bag, drop lists, Map Info, Monster Info and the wiki all use it. The refine rates did not change. `ITEMS.md` §3.

## Changes in v28m
- **World Map on its own tablet (NIIQ).** The globe button or **M** lifts a separate World Map tablet, the same size as My Tablet and without the menu tabs. On it: NIIQ's painted world (`images/maps/worldmap.webp`, made from `WORLDMAP-no-name.png`) with every map as a tap area, and a card for the chosen map with its **monsters, drops and ores**, info and quests. No scroll bars. `UI-UX.md` §34, `WORLD-MAP.md` §1 and §3.
- **The picture without names is used.** The names are live text on top, so they follow the language and stay sharp. `WORLDMAP-with-name.png` is kept as a reference for the places of the names.
- **Rule change:** the info of maps not visited yet can be read (it was `???`). Teleporting there still needs a visit.
- Portrait and phones keep the old World Map window, now with the same picture. The Elite note says 2 per type (it said 1).

## Changes in v28l
- **Eye Stalks watch the player in the Origami town (NIIQ).** The 13 Eye Stalks of Gadolinium were plain paper balls in Origami. They are folded eyes now: purple paper stem with a leaf cup, a faceted white paper ball, a folded teal or pink iris that follows the player, a pleated eyelid that blinks, and a slow sway. Same spots as in the Current look. Art Deco and Low-poly are unchanged. See `GADOLINIUM.md`. The town's ready-made pictures were made again; the fields did not change.

## Changes in v28k
- **12 new creatures instead of recolours (NIIQ).** The kinds of Phosphor Mire, Magnetic Highlands, Abyssal Trench and Promethium Hollow have their own paintings by NIIQ and their own way of moving (12 new rigs in `MONRIG`): toadstool, snail, moth; wind wolf, magnet bull, storm spirit; anglerfish, harpoon diver, crab; scorpion, hourglass sorcerer, crystal ape. Names, stats, skills and drops are the same; the height on screen and the dot colour of some kinds changed to fit. `MONSTER-ART.md`.
- The recolour tool (`modular/recolor-monsters.py`) and the `KIN` table are gone. The wiki shows the new pictures.

## Changes in v28j
- **Ready-made pictures for all Origami maps (NIIQ).** The ten fields now load as pictures too, like the town in v28i: Field 01-03, Phosphor Mire, Magnetic Highlands, Geosyncline, Ruins, Abyssal Trench, Ashfall and Hollow. Art Deco, Low-poly and the Current look are still built on the device, and so is any Origami map whose pictures cannot be used. `map-bake.js` makes all 11 maps in about 2 minutes. See `LOADING.md`.
- **Measured** (headless Chromium, no GPU, local server, 900 x 412; not measured on a real phone), v28i → v28j: town → Field 01 about 6.3 → 0.9 s, → Ruins 6.4 → 1.0 s. The next map is ready about 0.5 s after entering; before, it was still not ready after 8 s. FPS in the first seconds on a map was close to the 60 limit in both versions, so this test shows no clear FPS gain. Download per map: 2.0–2.8 MB on phones, 3.0–4.1 MB on computers. All pictures together: 66 MB in the repository.

## Changes in v28i
- **Ready-made map pictures, first sample: Gadolinium in Origami (NIIQ).** The town's Origami ground and sprites are now shipped as WebP files (`images/maps/baked/`) made by the new tool `node map-bake.js`, so the device opens pictures instead of drawing the map. Same art from the same code; phones also get the smoother edges that only computers had. If the pictures are missing, broken, too slow or made from another map layout, the map is built on the device as before. The other maps and styles are unchanged. See `LOADING.md` "Ready-made maps".
- **Measured** (headless Chromium, no GPU, local server; not measured on a real phone): time to prepare the town, phone size 7 s → 1.1–1.4 s, computer size 12–15 s → 1.3–2.5 s; 3.0 s on a simulated 10 Mbps line. Download: 2.5 MB on phones, 3.8 MB on computers.

## Changes in v28h
- **Idle reward after switching tabs (NIIQ):** browsers stop a hidden tab, so Idle earned nothing while the player was on another tab. Coming back after 60 s or more now opens the Idle reward window (80% / VIP 100%, up to 12 hours, same upgrade), and Idle keeps running (`IDLE.md`).
- **Fixes:** closing a tab that was already hidden no longer loses the hidden time, and a new Idle reward is added to an unanswered one instead of replacing it.

## Changes in v28g
- **Buff icons no longer shake under the mouse (NIIQ):** the icons under the character card were all rebuilt each time any countdown changed, and the hovered tile also moved up 1 px. Each icon is now made once and kept until its effect ends; only the changed text and clock sweep are updated, and hover brightens the tile without moving it. The details popover is no longer rebuilt on every tick. The status chips under a monster's HP bar had the same fault and got the same fix, so hovering stays steady and a click is no longer lost (`UI-UX.md` §31).

## Changes in v28f
- **Painted rare earths (NIIQ):** the 15 shards and 15 full ores use the paintings in `modular/items/rare_earth_minerals/` everywhere: bag, item info, Combine shards, Map Info and the wiki. New tool `python3 modular/slice-ores.py` (`AI-DROID.md`). The code-drawn ore icons of v28b are removed.

## Changes in v28e
- **Low-poly and Origami maps are built in a Web Worker.** The heavy half of a build (sun shadows and pixels, about 97% of the work) moved off the game loop. The game loop only builds the paper meshes and pastes the finished images. The pictures are pixel for pixel the same as v28d on all 11 maps. If the browser has no worker, or it stops, the build falls back to slices on the game loop. While you play, the worker rests between short bursts (`TA.wk.rest`); on a loading screen it runs at full speed. See `LOADING.md`.
- **Measured** (headless Chromium, 4 CPU cores, no GPU, so compare the numbers with each other only; not measured on a real phone). FPS in Origami while the next map builds: Field 01 35 → 37 (40 with nothing building), Road to the Ruins 34 → 39 (43 with nothing building). Game-loop time per frame while building: Field 01 8.9 → 4.9 ms, Ruins 11.8 → 7.0 ms, the same as with nothing building. Loading screen when switching the town to Origami: about 13 → 9 s. The next map is ready in about 40 s instead of more than 60 s (Field 01).

## Changes in v28d
- **AI-Droid outline (NIIQ):** the droid blended into the ground, so its wings, tail, disc and drill now have a crisp dark line, like the heroes. It replaces the old soft dark rim, works with all 8 halo colours and also shows in the Settings preview (`AI-DROID.md`).

## Changes in v28c
- **Normal monsters drop rare earth shards (NIIQ):** on the five maps whose monsters carry rare earths, a normal monster now drops one shard (chance about 2.5–3 times the old ore chance) and only its Elite drops the full ore, at the old Elite chance. Bosses are unchanged. Full ore from normal kills is 3–4 times as rare (`ITEMS.md`).
- Map Info (Item Drop) lists the shard and, marked "Elite", the full ore; small chances now show one decimal (2.5% instead of 3%). Offline idle gives shards.

## Changes in v28b
- **Rare earth shards (NIIQ):** each of the 15 rare earths is now a **shard** and a **full ore**. Digging finds both; ten shards make one full ore in the AI-Droid (**Combine shards**, new window, no fee, never fails). `DIG` holds `[shard %, full ore %]`; the value per tile is the same as in v28a, finds are 2.5–3 times as frequent (`AI-DROID.md`).
- **Full names only:** no element symbols or numbers on icons or in lists.
- **30 new ore pictures:** every rare earth has its own crystal shape and colour, and its shard is a broken piece of it.
- **Byte and Token only:** the Cash Shop still showed a Lanthanum balance and a "Buy · 8 Lanthanum" button. Both are gone, with the texts, the save field and the wiki entry.
- **Fix:** on computers the FPS / ping / online / time islands no longer cover window buttons.

## Changes in v28a
- **Ten levelling maps for Lv 1–50 (NIIQ):** four new maps, **Phosphor Mire** (16–20), **Magnetic Highlands** (21–25), **Abyssal Trench** (36–40) and **Promethium Hollow** (46–50), join the six old ones. Each map now covers five levels; the old monsters were re-levelled to fit (HP and ATK unchanged, bosses still Lv 20 and 55).
- **EXP from one formula:** `EXP_CFG` replaces the hand-set numbers, so every map gives more than the one before and Lv 1 → 50 takes about 2.5–3 h of nonstop fighting instead of about 25 minutes. The last main-quest reward went from 3,000 / 1,800 to 1,200 / 760 EXP (`CORE-LOOP.md` §3).
- **12 new monsters** with 15 new skills, 12 new materials and daily hunts. They are recolours of the existing paintings (`MONSTER-ART.md` §6).
- **All 15 rare earths can be dug up:** 11 new ores, element symbols on the icons, one table (`DIG`) for all chances, and the list in Map Info > Item Drop. Gadolinium Ore while digging went from 10–15% to 8%. The chances are provisional (`AI-DROID.md`).
- **World Map:** 11 nodes; links, neighbours and routes come from the portals. Four new music tracks. New wiki pages and pictures.

## Changes in v27h
- **New monster art (NIIQ):** all 20 monsters, both bosses included, use the paintings in `modular/monsters/` and are animated: idle, walk, wind-up and strike, skill cast, blinking, stun, hit and death (`MONSTER-ART.md`). Stats, skills and spawns are unchanged.
- **Sizes:** `h` of 10 monsters was adjusted to fit the paintings; names, damage numbers and the click area follow.
- **Pictures:** `images/monsters/`, the wiki and the Idle settings show the new art.
- **Tools:** `node modular/slice-monsters.js` cuts the parts. `modular/chrome-run.js` now waits for its page to load, which fixes random "image cannot be decoded" failures in all slice scripts.

## Changes in v27g
- **Hotkey rows (NIIQ):** the hotkey bar can show 1, 2 or 3 rows. The new **TABS** key at the end of the number row switches 1/3 → 2/3 → ALL; rows are added on top: 1–0, then Q–[, then A–' (32 slots). Slot size and colours are unchanged, only phones in landscape go from 40 to 36 px to fit the extra column. Old saves keep their 10 slots (`UI-UX.md` "v27g").
- **EXP bars moved:** Base EXP and Job EXP are now under the hotkey slots (3 decimals, Job Lv on the left) and no longer on the player card. Deeper fills, a solid dark track and outlined text keep the numbers readable in Light and Dim.
- **Player card layout (NIIQ):** the name has its own line; under it tier, class, Level, and Job Lv at the right end. The Lv badge under the avatar is gone.
- **Dodge and Idle** stand beside the hotkey panel instead of inside it, level with the bottom row. The tablet, NPC dialog, portrait chat, monster panel and announcement follow the height of the bar.

## Changes in v27f
- **Digging sound:** the AI-Droid's drill now plays NIIQ's recorded loop (`sounds/REO_Roadbreaker_Drill_Loop.mp3`) instead of the generated buzz: only while it drills, softer with distance (`AUDIO.md` §3.1). `node sounds/embed.js` puts the file into `index.html`.

## Changes in v27e
- **Smaller tent (NIIQ):** all 3 tents are now about as big as the small white dome house in town (about half of v27d) and take 3 x 3 tiles. Shadow, light, click area, door spot and blocked tiles follow (`AI-DROID.md`).

## Changes in v27d
- **AI-Droid jobs** (`AI-DROID.md`): right-click it (phones: long-press) for **Dig** and **Setup a tent**.
- **Dig:** the halo turns into a drill and digs for ore tile by tile in rows (never random), in the fields, while the game is open. Name tag "{player}'s AI-Droid (Digging)".
- **Setup a tent:** the halo turns into a tent; 3 designs, 8 multi-colour sets. Go in to rest: HP / SP recover 6x faster and monsters leave you alone. Decorating is for later.
- **Art:** `node modular/slice-droid-fx.js` cuts the drill and the tents. New sounds `drill` and `tent`.

## Changes in v27c
- **AI-Droid** (new, `AI-DROID.md`): the player's assistant floats at the right of the player's head on every map, in all four hero styles. Its wing span equals the head's size (first built at 50%, doubled at NIIQ's request). It only keeps the player company for now; it has no assistant functions yet.
- **Halo colour:** Settings > Graphic > **AI-Droid halo**, 8 colours (white is the default), with a preview. Saved as `S.droidHalo`.
- **Art:** `node modular/slice-droid.js` cuts `modular/ai-droid/AI-Droid-Halo.png` into `modular/ai-droid/parts/droid.webp`.

## Changes in v27b
- **Gadolinium Crystal monument redrawn** (Map art: Current only, `GADOLINIUM.md` §1): the crystal now stands half dug out of a terraced pit in the middle of the plaza, with the old lifting masts, chains and harness kept as part of the monument. Position, blocked radius, quest and touch behaviour are unchanged. The crystal turns see-through while the player stands behind it.

## Changes in v27a
- **Active combat** (rules: `COMBAT-FORMULAS.md` §9). **Dodge** (Space or the dodge button, 2 charges); a dodge in the last 0.5 s of a red circle is a **Perfect Dodge** (slow motion, charge back, SP, 3 s Counter). Every monster has a **Break gauge**: fill it to cancel its skill and hold it (bosses too) while it takes ×1.4 damage.
- **Every class has a 3-step basic chain**; the third hit (Finisher) shortens running cooldowns by 0.6 s and returns 2% Max SP.
- **Skills reworked** (`SKILL-SPEC.md`): Timber!! has no cast; Logging is now an attack that spends logs (top damage 1,750% → 900% ATK, no buff to keep up); Gaslighting pulls a 5 × 5 pack together; Focusing is a short burst; Aim Strike leaves Marks that Aiming Shower sets off; spells react with Freeze / Petrifaction / Burning; Supporter basic hits leave Halos that Cloud Flare spends.
- **Field 01–03 monsters each have one skill** with a red circle, so dodging starts at Lv 1. They still never attack first.
- Idle uses the new skills and dodges 60% of circles (never a Perfect). CP goes up by about 5–35% at the same level and gear (Lv 10–38), so the CP gates of the later fields are a little easier to reach.

## Changes in v26e
- **Smoother background map builds (Low-poly / Origami).** The build steps now yield by the number of pixels done instead of the number of rows, so one step rarely overruns the ~4 ms budget. In a headless test, steps longer than 8 ms fell from 57 to 9 (Field 01) and from 161 to 6 (Ashfall Ruins) per map; the total build time is about the same.
- **Honest FPS counter.** The FPS island was fed the frame time capped at 0.05 s, so it could never show less than 20. It now uses the real frame time. Game speed still uses the capped value.

## Changes in v26d
- **Origami now covers every map.** With Settings > Graphic > **Map art** (was "Town art") on **Origami**, all six fields are folded paper too: waterbomb-creased ground sheets, creased kraft paths, pleated pools (glowing lava in the two ruins), torn cracks (Geosyncline, Ashfall), pleated boss arenas with a folded star (Field 03, Ashfall) and paper versions of every tree, mushroom, crystal, rock, stele, pillar, brazier, ore vein and the caldera gate. Each field keeps its own colours and has its own light and live glows. Art Deco and Low-poly still change Gadolinium only; **Current** is still the default. Tiles, collisions, monsters, portals, warning signs, NPCs, players and the minimap are unchanged.
- **Code:** palettes in `TA.ORI.FP`, ground in `O.fground`, small paper litter in `O.fscatter`, props in `O.fprop`; `TA.of(map)` holds sprites, style and the compressed ground copy **per map**, because the current map and the map ahead are both in memory. `TA.set` rebuilds only the maps whose look changes. If a field fails to build, only that map falls back to its normal look.
- **Build time** (headless test on a CPU, one map at a time): ~6–7 s per field in LITE, up to ~15 s at 2× pixel density; not measured on a real phone; coming back to a field takes ~1.3 s. The map ahead is built in the background, and the long steps are now cut into short slices so play does not stutter.
- Fixed: a dark gap between the origami town ground and the cliff at the map edge; the loading screen could keep waiting for the old map if the map changed during a style switch. Details: `GADOLINIUM.md` and the `FIELD-*.md` files. Screenshots: `concepts/fields-origami-ingame/`.

## Changes in v26c
- **Painted Beginner hats 10% smaller** (6% on the two widest hairstyles, long wavy and home bun). New `V2_HAT_SCALE` in `modular-rig.js`; the brim stays just above the eyes. Applies in the game, the portrait and the character creator. SD, Chibi and Pixel hats are unchanged. Details: `PIXEL-HEROES.md`.

## Changes in v26b
- **Walk speed +15%.** The player walks at **4.968 tiles/s** (was 4.32), `PLAYER_SPEED`. Accelerator (+25%) and Soaked (×0.65) still multiply it. The idle simulator uses the same speed. Monsters and other townspeople are unchanged.
- **No distance lost at tile centers.** `moveChar` used to drop the rest of the frame's step at every path point, so at 60 fps the player really walked about 4.29 tiles/s (and would have reached only 4.62 now). The player now carries that step on to the next tile, so the real speed is 4.968 at any frame rate.

## Changes in v26a
- **Three painted Beginner hats** in the character creator's Hat tab: Yellow School Hat, Sky Blue Cap and Camouflage Bucket Hat (art in `modular/headgears/`). They replace the code-drawn hats in the Painted style and are oversized on purpose, pulled down to just above the eyes. Short hairstyles wear a slightly smaller hat (6–15%), because they do not fill the full size. Hair under the hat is hidden, so all 21 hairstyles fit. Cut by the new `modular/slice-hats.js` into `modular/parts/beginner_v2/hat/` (3 files, ~185 KB, loaded when first needed).
- The ids (`hat_kindergarten`, `cap_blue`, `hat_hiking`) are unchanged, so saved characters keep their hat; the names changed in all three languages. In SD / Chibi the brown hiking hat became a camouflage bucket hat too. Details: `PIXEL-HEROES.md`.

## Changes in v25z
- **Painted Death Warden set.** In the Painted style the four costumes (skull hood, smoke cloak, scythe, chain wings) are now the painted art from `modular/COSTUME_ALL_Death-Warden-Suit.png`, on every archetype (the scythe stays Fighter-only). The cloak hides the legs, its hem drifts, trails behind while walking and spreads on the ground when sitting; the sleeves and gloves turn dark purple; the chain wings sway; the scythe has its own idle, walk, sit and two attack poses. Cut by the new `modular/slice-warden.js` into `modular/parts/warden_v2/` (7 files, ~260 KB, loaded when first worn or seen on another player).
- The Shop, bag and costume slots show the new pictures (`images/costume/warden-*.webp`). The hood's text now says "glowing eyes" (purple in the painted art, red in the other styles). Prices and rules are unchanged; SD, Chibi and Pixel keep their own drawings.
- The character creator draws the hero smaller while a tall weapon costume (scythe, ice staff) is worn, so its top is no longer cut off. Details: `PIXEL-HEROES.md`.

## Changes in v25y
- **Combo damage numbers are easier to read.** A dark line now separates the coloured digits from the white rim, the white rim only runs around the outside of the number, the digits overlap less (4% instead of 10%) and the top of the gradients is no longer near white. CRITICAL! / OVERLOAD! have a dark rim only. Classic is unchanged. Details: `UI-UX.md` §14a.

## Changes in v25x
- **Painted Frost Crystal Staff.** In the Painted style the weapon costume (`cos_staffCrystal`) is now the painted ice staff from `modular/COSTUME_WEAPON_Crystal-Ice-Staff.png` instead of the code-drawn one. It is about 1.6 times as tall as the hero, a little longer than the Death Warden's scythe. Its nine loose shards float, ice sparkles twinkle and the crystal lights up while casting. The Shop, bag and costume slots show the new picture (`images/costume/staff-crystal.webp`). Price, rules and texts are unchanged. SD, Chibi and Pixel keep their own drawing of the staff.
- One of the two Spellcasters in town wears it; the other shows the painted staff of its gear level. Details: `PIXEL-HEROES.md`.

## Changes in v25w
- **Painted weapons for the Ranger, Spellcaster and Supporter.** Five bows, five staffs with five shields, and five scepters with five shields (Lv 10, 20, 30, 40, 50) replace the code-drawn ones in the Painted style. The picture follows the level of the worn piece. With this every archetype has painted gear. Cut by `modular/slice-jobs.js` from `modular/RANGER_BOW_*`, `SPELLCASTER_STAFF_*`, `SPELLCASTER_SHIELD_*`, `SUPPORTER_SCEPTER_*` and `SUPPORTER_SHIELD_*` (25 files, ~430 KB together, each loaded when first worn).
- **Poses:** the bow string is drawn by the game, so it really bends when shooting; the crystal of a staff or scepter lights up while casting (violet / green); staffs are held further from the face, also when attacking and sitting.
- **Other players in town** carry the new art too, at their own gear level.  SD, Chibi and Pixel look as before. Details: `PIXEL-HEROES.md`.

## Changes in v25v
- **NPC art moved into `modular/`.** The folder `npc/` is now `modular/npc/` (source paintings, `slice-npc.js` and `parts/`), next to the hero art. The game loads the pictures from there; nothing looks different.

## Changes in v25u
- **The tablet no longer freezes the first time it is opened.** The first lift stopped the game for 0.2–1 s, and the first visit to a page for up to 0.3 s, while the graphics card prepared the effects. This now happens behind the loading screen at game start (`tabWarm()`), which makes that screen about 1 s longer (2–3 s the very first time in a browser). Phones and portrait screens do not use the tablet and skip it. Details: `LOADING.md`.

## Changes in v25t
- **Town frame rate on slow devices.** Repainting the 12 other players took most of each frame, and it was a fixed number of players per frame, so a slow device got slower still. It now has a time budget (an eighth of the real time, at most 3 players per frame) and the most overdue player goes first. SD and Chibi players use the same finished pictures. With the CPU slowed down 4×, the middle of town went from about 16–21 to 30–45 fps (Painted) and from about 22–35 to 30–43 fps (SD). On a slow device the other players move less smoothly; nothing else looks different.
- **Pixel style no longer stalls on entering town.** Building its frames is limited to about 5 ms per game frame: about 49 instead of 20 fps in the first 2 seconds.
- **Fixed:** after a slow start the game clock could begin below zero, which showed an "ellipse … radius is negative" error box.

## Changes in v25s
- **NPC zones are visible.** The area around each town NPC where nobody can stand now shows as a soft aura on the ground, in a colour per NPC, with a slow wave of light running out to its edge. The blocked tiles did not change. FPS with the aura on and off is the same within measuring noise. Details: `GADOLINIUM.md` §2.

## Changes in v25r
- **Loading screen follows the theme.** The see-through veil, text and bar use the HUD colours, so they change with Light / Dim / System. The bar is one solid accent colour (no gradient), and the player's own character, with its current look and gear, runs at the end of it. Details: `LOADING.md`.
- **NPC dialog follows the theme.** The dialog was always navy; its panel, border, name tag, text and button now use the HUD colours too. Details: `UI-UX.md` §21.

## Changes in v25q
- **Painted town NPCs.** Guide Lumi, Bors, Captain Veyra, Sera and Narvis now use the painted art in `npc/`, both in town and as the portrait in the dialogue window, in every hero style. They breathe, blink and turn to the player; Sera's crystal and Narvis's ring float and glow. Same size and thin dark rim as the painted heroes. Cut by the new `npc/slice-npc.js` into `npc/parts/` (10 files, ~360 KB together). The older code drawings only show while the pictures load. Details: `GADOLINIUM.md` §2.

## Changes in v25p
- **Painted Ranger, Spellcaster and Supporter.** The Painted style now covers all five archetypes. The three suits come from `modular/RANGER_V2_BODY.png`, `SPELLCASTERFIGHTER_V2_BODY.png` (Spellcaster) and `SUPPORTER_V2_BODY.png`, cut by `modular/slice-jobs.js` into `modular/parts/<job>_v2/` (~70 KB each). Their hats and the Ranger's cape are not drawn on the painted suits. **Weapons and off-hands are still the code-drawn ones until painted art arrives**; staff, mace and bow got new hold, cast and shooting poses so they stay clear of the face.
- **The 12 other players in town are painted too** when the player uses the Painted style, each with their own hairstyle, colours and face. Fighters carry the painted sword and shield (Lv 30 and 50) instead of the scythe costume; the player in the full Death Warden set keeps it. In SD, Chibi and Pixel they look as before.
- **Speed:** each other player keeps a finished picture that is redrawn 12 times a second (24 while walking, at most 3 players per frame). With all 12 on screen the game runs at 60 fps on the test computer.

## Changes in v25o
- **Fighter shields redrawn.** The five painted shields (Lv 10–50) are now seen from the same three-quarter angle as the body, with a visible edge, instead of flat from the front. New `modular/FIGHTER_SHIELD_10-20-30-40-50.png`, cut again with `modular/slice-jobs.js`; size in the hand and poses are unchanged.

## Changes in v25n
- **Painted Fighter.** The Painted style now also draws the Fighter: red plate suit, five swords and five shields. The sword and shield change with the level of the worn piece (Lv 10, 20, 30, 40, 50). Two attacks alternate: an overhead cleave and a rising slash. Hairstyles, faces, hair / eye / skin colours and the creator work as for the painted Beginner.
- The painted Fighter shows no cape or iron helm (there is no painted art for them yet); costumes still show. Art is cut by the new `modular/slice-jobs.js` into `modular/parts/fighter_v2/`. Ranger, Spellcaster and Supporter still fall back to SD.

## Changes in v25m
- **21 painted hairstyles (11 male, 10 female) for the painted Beginner.** Cut from the pearl-white sheets `modular/HAIRS_*.png` by `modular/slice-hair.js` into `modular/parts/beginner_v2/hair/<style>.webp` and coloured live, so every hair colour works on every style. Two styles are new: `m_tousled` (the original look) and `f_aline`. Long hair falls behind the body. Brows follow the hair colour; eye colour and skin tone (head and hands) now work on the painted hero too.
- **Character creator.** New characters start in the painted style with the creator showing the painted art: a bigger preview, 6 hairstyles per row with the hair colours in view, painted thumbnails for hair, faces and hats, eye colour on all ten faces. The outfit tab is hidden because the painted outfit has one colour. SD / Chibi / Pixel keep the old creator, and saves that already have an appearance keep their hero style; a painted save now shows the hairstyle and colours chosen in the creator.

## Changes in v25l
- **Clearer face on the painted Beginner in the field.** An eye is only ~5 px wide there and its brown-gold paint blended into the skin. At field size the hero now uses `faces_field.png`: eyes 1.25x wider and 1.5x taller, dark lash lines, white eye whites, a richer iris, darker brows and mouth, for all ten faces and the blink. `modular/slice-v2.js` makes it from the same art. Big pictures (character creator) keep the original paint.

## Changes in v25k
- **The head no longer pops up and down while walking (`solvePose` / `tuneV2` in `modular-rig.js`).** The walk stretched the torso and bounced the head separately on every step (~4.4 a second). Now the head is fixed to the neck, the torso keeps its shape and the body bob is about half of what it was; the painted Beginner follows its soles only 30% while walking. Applies to the painted, SD and Chibi heroes and other players. All other poses are unchanged.

## Changes in v25j
- **Every character in the world is 1.6x bigger (`CHAR_K` in `index.html`).** The player in all four hero styles, other players and the 5 town NPCs now stand as tall as the painted Beginner (~95–98 px). Name plates, quest marks, chat bubbles, status / cast / gathering bars, click areas, body auras and skill effects around a character scale or move with it. NPC positions are unchanged; the kept-clear tiles in front of an NPC go two rows deeper so nobody stands over it. Monsters, buildings, portraits and dolls keep their size. `heroK()` from v25i is gone. `BAKE_DPR` in `modular-rig.js` went from 2 to 3 so the bigger SD / Chibi characters stay sharp.

## Changes in v25i
- **Painted Beginner V2 is 1.6x taller in the world, with a rim half as thick (`index.html`, `modular-rig.js`).** `heroK()` scales the player's hero in towns and fields; the HUD avatar, Tablet doll and character creator keep their size. `heroLift()` raises the AUTO tag, cast bar, chat bubble, status plate, EXP / loot texts and damage numbers over the player to match. The dark rim went from 0.8 to 0.4 px. Other hero styles are unchanged.

## Changes in v25h
- **Painted Beginner V2 replaces the Origami test hero (`modular-rig.js`, `index.html`, `modular/slice-v2.js`, `modular/parts/beginner_v2/`).** The new `modular/BEGINNER_V2_*.png` and `BEGINNER_KNIFE_SHIELD.png` art is cut into 13 pictures and moves on the skeletal rig: idle, walk, two alternating attacks (stab, slash), cast, hurt, sit and die, with knife, shield and 10 faces that follow the action. **Settings > Graphic > Hero style** now offers `sd` (default) | `chibi` | `v2` (Painted / ภาพวาด / イラスト) | `pixel`; a saved `origami` becomes `v2`. Only the player's own Beginner uses it. Hairstyle, hair / eye / skin colour and outfit colour have no effect on it yet. See PIXEL-HEROES.md.

## Changes in v25g (replaced by v25h)
- **Origami Beginner Hero Style Toggle (`modular/parts/beginner/`, `modular-rig.js`, `index.html`):** Sliced `modular/BEGINNER.png` into 6 articulated, joint-aligned PNG parts (`head.png`, `body.png`, `arm_near.png`, `arm_far.png`, `leg_near.png`, `leg_far.png`; ~162 KB total) and added a `PROPORTIONS.origami` preset + lazy loader `MODRIG.loadOrigamiBeginner()` and `MODRIG.onPartLoad()` refresh hook. Added an optional **Origami** (`โอริกามิ` / `折り紙`) toggle to **Settings > Graphic > Hero style** (`S.heroStyle`: `sd` | `chibi` | `origami` | `pixel`; default remains `sd`). When `origami` is selected, Beginner characters render with the 2-bone articulated Origami PNG rig across idle, walk, dagger stab, cast, sit, hurt, HUD avatar, Tablet doll, and Character Creator while non-Beginner archetypes fall back to `sd`. Synced `MD/index.html` and `MD/modular-rig.js`.

## Changes in v25f
- **Settings > Graphic > Town art (`S.townArt`):** Gadolinium can now be drawn in four styles: **Current** (default), **Art Deco**, **Low-poly** and **Origami**. The choice is saved; unknown values fall back to Current. Fields keep their normal look.
- New `TA` module in `index.html` (before `/* ground */`). Low-poly and Origami build small triangle meshes from the town map, bake one sun shadow map for the whole town, and rasterise the ground into the normal ground chunks plus one cached sprite per building / prop (props share sprites by variant). Art Deco is drawn with canvas 2D the same way. Portals, warning signs, NPCs and players are unchanged.
- Build time on the loading screen (headless test, LITE): Art Deco ~0.5 s, Low-poly ~5–9 s, Origami ~8–13 s. The rendered ground is kept as WebP blobs, so coming back to town takes under 1 s. If a style fails to build, the town falls back to Current.
- Hooks: `groundGen` hands the town to `TA.gen`; the render loop calls `TA.draw(o)` for each static; `bldTopZ` uses the restyled building's height for label plates. In-game screenshots: `concepts/town-art-ingame/`.

## Changes in v25e (concept, no game change)
- Added an Origami style sample of Gadolinium in `concepts/origami/`: the same town layout and buildings folded from paper, with paper tooth and fibres visible at normal size (code-drawn in the game projection; heroes as die-cut paper standees).
- `compare-4-styles.png` puts the current town, Art Deco, Low-poly and Origami side by side. `index.html` is unchanged.

## Changes in v25d (concept, no game change)
- Added a Low-poly concept sample of Gadolinium in `concepts/low-poly/` (`gadolinium-low-poly-sample.png`, same camera and framing as the Art Deco sample). It keeps the current colony layout and buildings, read from the game's town map, and changes only the art style. It is set at dusk, with flat-shaded facets, sun shadows, and the crystal as the main light source. Also added `compare-3-styles.png` (current / Art Deco / Low-poly) and the renderer (`lp3d.js`, `render.js`). `index.html` and the town docs are unchanged.

## Changes in v25c (concept, no game change)
- **Art Deco Gadolinium concept sample (`concepts/art-deco/`, NIIQ).** Added a code-drawn sample of Gadolinium restyled as Art Deco architecture (civic axis crystal → promenade → Guild, stepped setbacks, sunburst plaza, parterre lawns, Deco kiosks and lamps, airship mast) at in-game iso scale, with its canvas source and a render script. `index.html` and the town docs are unchanged until the style is approved.

## Changes in v25b
- **Swirling Vortex Warp Portals & Auto-Hunt Warp Lock (`index.html`, NIIQ).** Replaced the old oval-and-pylon warp portal (`drawPortal`) with an animated swirling vortex ring renderer (`drawPortalVfx` / `PORTAL_THEMES`) featuring a cached + animated miniature destination-map atmospheric preview window inside the open portal center (`getPortalScene` for Town, Field 01–03, Geosyncline, Road to the Ruins, Ashfall Ruins, and Special zones) and color-matched portal plates & minimap markers across 4 categories: **Town (Blue)**, **Field (Green)**, **Dungeon (Red with crackling electric sparks)**, and **Special Area (Purple)**. Added auto-hunt warp protection (`S.idle && !(player.nav && player.navPortal === p)`) so Idle auto-hunt can never accidentally trigger map transitions, while Quest Auto-Navigation (`player.nav`) still walks cleanly through portals. Synced `MD/index.html` and updated `MD/WORLD-MAP.md` and `MD/IDLE.md`.
- **2.5D SD Town NPC redesign & non-blocking clearance zones (`index.html`, NIIQ).** Replaced the legacy chibi town NPCs with a dedicated 2.5D SD cel-shaded renderer (`TOWN_NPC`) matched directly to the player `MODRIG` art tone (`#251a33` outline, 3-stop cel gradients, sculpted 3/4 anime head, glossy eyes & hair sheen, ~55–62 px world scale) while preserving every character design from the reference sheet: **Guide Lumi** (silver-white bob, lavender-white hooded jacket with 3-triangle emblem, brown satchel with swaying crystal charm, glowing cyan holographic map tablet), **Bors the Merchant** (stout bearded merchant with pointed ears, brass aviator goggles cap, mustard vest with emblem, rolled backpack, 3 swaying glossy potion bottles, thumbs-up), **Archetype Helper Sera** (high dark-purple ponytail, flowing asymmetric white-and-lavender coat over dark bodysuit, gold diamond pendant, floating glowing lavender crystal), **Narvis** (messy seafoam-teal hair, charcoal-and-mint geometric cloak/robes with diamond talisman, rotating segmented stone portal ring with 3 glowing cyan crystals), and **Captain Veyra** (spiky copper-red hair, sleeveless burgundy forgemaster apron with emblem, fingerless gauntlets, hip pouch, massive grounded steel warhammer). Added smooth 2.5D turn-flip facing, blinking & animated signature props, custom bust-framed 152×152 dialogue portraits (`TOWN_NPC.drawPortrait`), per-NPC nameplate heights (`PLATE_Y`) with clean quest-mark clearance, and reserved non-overlapping clearance zones around every NPC in `town.blk` (`NPC_OCC_OFFS` 3×3 ring + front isometric occlusion tiles), non-occluding side talk spots (`npcTalkSpot`), and 4.2-tile wanderer spacing so players and wanderers never block an NPC. Synced `MD/index.html` and updated `MD/GADOLINIUM.md`, `MD/TOWN-ALIEN.md`, and `MD/PIXEL-HEROES.md`.
- **Space Settlement town redesign & framerate optimization (`index.html`, NIIQ).** Replaced all medieval buildings and props in Gadolinium with space settlement architecture and colony assets: Command Center HQ (`guild`) with observation bridge, radar dish, solar wings and gold Kapton thermal foil; Research Station (`tool`) with satellite dish and telemetry screen; Living Quarters Biodome (`inn`) with skylight crown and Kapton utility pod; Fabrication Foundry (`smith`) with twin heat-exchanger cooling towers; 5 alternating colony module styles across the 10 town houses (`dome`, geodesic `biodome` with terraformed garden, arched hydroponic `greenhouse`, `research`, and elevated `hab` pod); 2 spaceport landing pads (`lander` `01`/`02`) with conical spacecraft; plus modular supply kiosks (`stall`), solar beacon pylons (`lamp`), cryo/O2 cylinders (`barrel`), aerospace cargo containers (`crate`), holographic gate warning beacons (`warnsign`), solar panel arrays (`solar`), 6-wheeled rovers (`rover`), comms/radar towers (`dish`), titanium-silver central hub plaza, and alloy walkways. Added offscreen sprite caching (`drawCached`) for static buildings, props, and the Crystal dais, pre-baked static prop halos & cached RGB `glow()` sprites, removed `shadowBlur` on NPC plates, culled off-screen town sky redraws, cached the vignette & wanderer 2.5D looks, batched particle draws, and throttled the minimap to 15 fps to keep town framerate smooth. Synced `MD/index.html` and updated `MD/GADOLINIUM.md`, `MD/TOWN-ALIEN.md`, and `MD/REO-INSTRUCTIONS.md`.
- **Constant-size paperdoll layered behind equipment slots (`index.html`, NIIQ).** Kept the hero at one constant scale (`3.85` in 2.5D / `3.75` in Pixel) inside `drawDoll()` regardless of worn gear or costumes (wings, Frost Crystal Staff, Death Warden Scythe). Enlarged `#dollCv` to `560 × 680` layered at `z-index: 1` behind the 14 equipment slots (`z-index: 3`) and CP pill (`z-index: 2`), clipped cleanly inside `.tb-eqg` / `.tb-stage` / `.eq-board.v23k` (`overflow: hidden`) so oversized costumes never shrink the hero and never overflow outside the equipment area or tablet.
- **Costume slot double-click to remove & Light-mode Costume styling (`index.html`, NIIQ).** All 4 worn costume slots (`head`, `body`, `weapon`, `wing`) now require a **double-click / double-tap** (380 ms window, matching worn equipment slots) to remove back into the bag; a single click selects the slot (opening Item Info with Remove button and localized EN/TH/JP `cos_dbl_off` / `cos_dtap_off` hint in Bag, or showing a toast hint on Character Stats). Fixed Light-mode Costume backgrounds (`.tb-cos`, `.tb-cs.on`, `.dot.cos-dot`, `.shop-h`) so worn costume slots and Cash Shop costume thumbnails render in a bright pastel lavender-ivory style in Light mode while keeping the dark navy + gold theme in Dim mode (`#tabDev.dim`). Synced `MD/index.html` and updated `MD/UI-UX.md`.
- **Frost Crystal Staff 2.5D costume redesign (`modular-rig.js`, `index.html`, NIIQ).** Rebuilt `staff_crystal` to match the `PXS` reference look and full-height scale: ice-blue shaft with silver helical ribbon, lower crescent guard and twin faceted pommel gems reaching the feet, upper double sweeping silver crescent blades, angled lavender-ice side crystals, towering faceted central ice crystal above the wizard hat, natural diagonal mage staff stance, and a live animated frost overlay (`drawFrostStaffFx`: breathing frost aura, sweeping specular glint across the crystal, 8 bobbing faceted ice shards, and 8 twinkling 4-point ice stars) on top of the baked static staff body. Synced `MD/modular-rig.js`, `MD/index.html`, and updated `MD/PIXEL-HEROES.md`.
- **Face-gear hidden on the character face for all classes (`modular-rig.js`, NIIQ).** Mapped `EQ_PART_MAP.face` to `"none"` for every class (`beginner`, `fighter`, `ranger`, `spellcaster`, `supporter`) and guarded `drawFaceGear()` calls when `sl.face` is `"none"`, keeping facial expressions unobstructed and reducing head-render work while keeping all Face-gear equipment items, icons, rolls, set bonuses, and stats intact. Synced `MD/modular-rig.js` and updated `MD/PIXEL-HEROES.md` and `MD/EQUIPMENT-SLOTS.md`.
- **Live HUD portrait refresh & post-archetype appearance editing (`index.html`).** Verified that 2.5D character appearance (`S.app`: gender, hairstyle, hair colour, face, eye colour, skin tone) is preserved across archetype changes (never reset to job presets). Added immediate `drawAvatar()` / `drawDoll()` refreshes on archetype change (`becomeArch`, `setArch`), equipment changes (`afterGearChange`), and costume wear/remove (`cosWear`, `cosOff`), and hid class headgear on the Hair / Face tabs when editing appearance after changing archetype (`ccPx`). Updated `MD/PIXEL-HEROES.md` and synced `MD/index.html`.
- **Monster panel follows Light / Dim / System theme (`#mobBar`).** Switched `#mobBar` from fixed dark navy to the HUD theme tokens (`--panel`, `--line`, `--shadow`, `--ink` plus `--mo-*` Light/Dim tokens for the Lv pill, element pill with accessible Light-mode `[data-el]` colours, HP track, status chips, tag, hit ring, and boss warning), matching the rest of the HUD panels when switching UI Display Mode. Updated `MD/UI-UX.md` and synced `MD/index.html`.
- **Dagger forward grip & straight-stab attack (`modular-rig.js`, NIIQ).** Added dedicated `dagger` weapon handling (`CATALOG.mainhand` `knife.kind = "dagger"`): Beginner characters now hold the dagger with the tip pointing forward above the buckler across idle, walk, and sit poses (both SD and Chibi), and normal attacks perform a crisp linear forward stab (waist chamber → straight-ahead lunge thrust with ice-blue piercing streak, or gold on the 3rd-hit combo via `slash` → follow-through → recovery) instead of the overhead spinning cleave.
- **Tablet Character Creator redesign (NIIQ).** Rebuilt `#cc` as a **zero-scroll Tablet** interface (`.cc-tab`, matching My Tablet's bezel, speaker/home bars, pastel cards, Light/Dim mode, and zero horizontal/vertical overflow across desktop, mobile landscape, and mobile portrait) with a **top-right language switcher** (`ไทย` / `EN` / `日本語`) that translates the creator live without losing edits.
- **Removed Beginner mouth mask:** `EQ_PART_MAP.face.beginner` now maps to `"none"` (and creator preview hides face gear), removing the dark `cloth_mask` over Beginner characters' mouths both in the creator and in-game.
- **10 gender-specific hairstyles (5M + 5F) with colour-synced visual previews:** 5 Male hairstyles (`m_crew`, `m_undercut`, `m_messy`, `m_kr_part`, `m_dreads`) and 5 Female hairstyles (`f_bob_school`, `f_shoulder_bangs`, `f_home_bun`, `f_long`, `f_dreads_long`), rendered live as canvas thumbnails (`MODRIG.drawHairPreview`) that recolour immediately with the selected hair colour.
- **10 hair colours & 10 matching eye colours:** Expanded to 10 shared hues (`black`, `brown`, `blonde`, `orange`, `red`, `pink`, `purple`, `blue`, `mint`, `silver`).
- **10 facial expressions (`MODRIG.FACES`):** `normal`, `smile`, `frown`, `angry`, `love`, `sleepy`, `confused`, `crazy`, `gaunt`, `eyeroll` with live face thumbnails (`MODRIG.drawFacePreview`). Eye colour swatches stay active for the 6 colourable faces and disable cleanly for the 4 fixed stylized-eye faces (`love`, `sleepy`, `crazy`, `gaunt`).
- **10 skin tones (incl. Metallic Silver):** 6 natural fair-to-ebony tones (`porcelain`, `light`, `warm`, `tan`, `deep`, `ebony`) + 4 fantasy/metallic tones (`green`, `blue`, `red`, and specular chrome `metallic` silver).
- **Back-hair layering behind torso & 10 outfit colour pairs:** Moved `drawHairBack` behind the torso, arms, legs, and outfit (`3a2` in `modular-rig.js`) and trimmed long front framing strands to jaw level so long hairstyles flow naturally behind the clothes instead of covering the chest. Added a dedicated **Outfit (`สีชุด`)** tab with **10 dual-tone Beginner outfit colour pairs** (`royal`, `crimson`, `emerald`, `violet`, `sakura`, `obsidian`, `ivory`, `sunset`, `aqua`, `cocoa`) that recolour the Beginner tunic, sleeves, lapel, trim, strap, and pants live.
- **4 Beginner hats (`APP_HATS`):** `none`, `hat_kindergarten` (yellow Japanese kindergarten hat), `cap_blue` (blue cap), and `hat_hiking` (brown hiking hat), with live hat preview cards (`MODRIG.drawHatPreview`) and live in-world/HUD rendering for Beginner characters. Synced `MD/index.html`, `MD/modular-rig.js`, `MD/PIXEL-HEROES.md`, `MD/UI-UX.md`.

## Changes in v25a
- **Modular 2.5D SD hero system (`modular-rig.js`, NIIQ).** Player characters and town wanderers now default to the 2-sided (Left/Right with smooth 2.5D turn flip) **SD 2.5D (~3.1 heads)** articulated skeletal rig, height-matched to REO's world scale (~59 px crown height) with 2-bone elbow/knee joints and smooth pose cross-fading (`idle`, `walk`, `attack`, `cast`, `sit`, `hurt`, `die`).
- **Live modular equipment & costumes:** Wearing or removing items across REO's equipment slots (`head`, `overhead`, `aura`, `face`, `body`, `arm`, `leg`, `foot`, `mainhand`, `offhand`) and costume slots (`wing`, `weapon`, `head`, `body` including White Wings, Frost Crystal Staff, and the full Death Warden set) updates the character immediately in the world, HUD avatar, Character/Equipment tablet paperdoll, and Character Creator.
- **Character Creator upgrade:** In 2.5D mode, players can pick from **7 hairstyles** (`spiky`, `student`, `long`, `ponytail`, `bob`, `twin`, `braid`) and **4 skin tones** (`light`, `warm`, `tan`, `deep`) in addition to gender, hair colour, and eye colour, with full EN / TH / JP localization.
- **Settings → Graphics → Hero style (`S.heroStyle`):** Switch live between **`2.5D SD`** (default), **`2.5D Chibi`**, and **`Pixel`** (preserving the `PXH` pixel-art renderer intact). Updated `MD/index.html`, `MD/modular-rig.js`, `MD/PIXEL-HEROES.md`.

## Changes in v24n
- **Weapon normal-attack poses reworked for natural motion (NIIQ).** Updated `PXH` attack animations across all 8 directions and synced `costume-wings.html`, `costume-staff.html`, `costume-warden.html` and `MD/index.html`:
  - **Knife (Beginner Hit, keys 0–3):** forward stab from the front (draw knife back at waist → thrust straight ahead with ice-blue piercing streak `thrustPx` → follow-through → recover); 3rd-hit Slash (keys 4–7) keeps the gold-spear dash thrust with aligned blade.
  - **Sword (Fighter):** top-to-bottom overhead slash (`arcDown`) while raising the knight shield across the chest to guard (`guardShield`). Wearing the two-handed Death Warden Scythe (`ng` / `PXK`) keeps the two-handed grip without shield and uses the clean top-to-bottom cleave.
  - **Magic Staff (Spellcaster) & Holy Magic Staff (Supporter cast / Edict of Radiance, keys 5–9):** hold the staff upright (gently tilted forward) and extend it forward to cast, keeping the face clear in `SE` (`staffHand`) and keeping Frost Crystal Staff (`PXS`) upright during casting.
  - **Mace (Supporter melee / Edict of Collapse, keys 0–4):** top-to-bottom overhead smash (`arcDown`) similar to the sword, raising the Grace Aegis kite shield to guard.
  - **Bow (Ranger):** straight upright vertical bow in all 8 directions (`rangerBow`, `drawBowVert`, fixing the horizontal front/back bow, the hidden `NE` bow, and the duplicate idle bow in `E`), taut drawn bowstring with nocked arrow, and a crisp shooting arrow with wind trail. `PIXEL-HEROES.md`.

## Changes in v24m
- **Death Warden set: 4 costumes for the Fighter (NIIQ design sheet).** In the Cash Shop, worn one by one: **Death Warden's Skull Hood** / ฮู้ดกะโหลกผู้คุมความตาย (Head, every job, 70 Tokens): a dark peaked hood over a skull with glowing red eyes, hiding the hair and headgear; **Death Warden's Smoke Cloak** / ผ้าคลุมควันมืดผู้คุมความตาย (Clothes, every job, 90 Tokens): a long tattered robe that floats above the ground (no legs or feet) with dark smoke rolling off the hem; **Death Warden's Scythe** / เคียวแดงดำผู้คุมความตาย (Weapon, **Fighter only**, 100 Tokens): a long black scythe with a huge red-black glowing blade, in place of the greatsword, swung with the attack (blood-red arc); **Death Warden's Chain Wings** / ปีกโซ่ตรวนผู้คุมความตาย (Wings, every job, 90 Tokens): black-purple chains fanning out from the back like wings, swaying, with purple sparks. Prices are placeholders. Every Fighter in town carries the scythe and one player wears the whole set.
- **Head and Clothes costumes work now.** They are drawn into the pixel hero itself (`PXH.frame(…, cs)`, `cs` = `"ng,h:skull,b:cloak"`), in every job, sex, direction and pose. New renderers: `PXK` (scythe), `PXL` (chain wings, on the `PXW` rig), `PXM` (cloak smoke); `COS[k].px` / `wr` / `smoke` pick them (`COSR`). The Fighter's greatsword is hidden under a weapon costume (`ng`) like the Spellcaster's staff.
- Preview sheet **`costume-warden.html`** (all 4 pieces alone and together, every job, 5 poses, 8 directions, game size); `costume-sync.py` now also copies `PXK`, `PXL`, `PXM`. GIFs: `images/costume/warden-idle.gif`, `warden-walk.gif`, `warden-attack.gif`. `PIXEL-HEROES.md`, `EQUIPMENT-SLOTS.md` §7, `ITEMS.md`, wiki.

## Changes in v24l
- **Better / worse arrows on gear (NIIQ).** In the Inventory, every piece of your own class shows a green ▲ (wearing it raises your CP) or a red ▼ (it lowers your CP) in the top-left corner of its cell; other classes' pieces get none. Compared by CP with the piece swapped in. `ITEMS.md` (v24l), `UI-UX.md`, wiki.
- **Class stripe on gear (NIIQ, option C).** Every gear cell and worn slot has a stripe in its class colour on the left edge (Beginner grey, Fighter red, Ranger green, Spellcaster violet, Supporter amber), replacing the faint tile tint as the way to tell classes apart. Cells are laid out in rows (arrow or Lv / +refine on top, icon, stars) so nothing overlaps; a lock sits beside the icon. Worn slots in the tablet also got back their own style (it was dropped by a duplicate `style` attribute).
- **Item Info card shadow (NIIQ).** The tablet's Item Info column now has the same bottom shadow and gradient as the other two cards, in light and dim mode. `UI-UX.md`.

## Changes in v24k
- **Currencies renamed (NIIQ):** Scandium → **Byte**, Yttrium → **Token** (Japanese バイト / トークン; the short unit "Sc" in the UI is now the word). Saves keep `S.sc` / `S.y`, so balances carry over. The unit words come from `t("cur_sc")` / `t("cur_y")`. The No Arrow icon's element tile reads "B 8". The Scandium Crystal quest item keeps its name. `ECONOMY.md` §1.
- **Every monster drops Bytes by Level (NIIQ):** normal **Level × rand(1, 2)**, Elite **Level × rand(3, 5)** (Elite Level = kind + 2); bosses drop like an Elite. Replaces the old per-monster `sc` ranges (Elites ×4). Lumite 3–7 → 1–2, Magnoculus 80–120 → 17–34, Pyromagus 825–1,245 → 48–96, Gadolith 1,000–1,600 → 60–100. Hunt rewards (kills × average × 1.6) and the Idle / offline estimate follow (e.g. Hunt: Lumite 120 → 36). Field docs, `QUESTS.md`, wiki.

## Changes in v24j
- **The Beginner's Slash is a dash strike (NIIQ).** After a 0.07 s wind-up the hero dashes straight through the target and 1.3 tiles past it (0.13 s), striking as it passes; a gold spear of light shoots out ahead and a gold trail with afterimages marks the path. The dash stops before walls, the map edge and portals. New pixel-hero pose: a forward thrust with a spear streak (keys 4–7). Damage is unchanged (150% ATK + 60% splash).
- **Impact grows along the combo:** Hit 1 small white spark → Hit 2 more sparks, a blue ring, a brighter tick (`hit2`) → Slash gold sparks, two gold rings, a star flash, shake and hit-stop. `JOBS.md` §1b, `PIXEL-HEROES.md`, `AUDIO.md`, wiki.

## Changes in v24i
- **Beginner basic attack: Hit & Slash (NIIQ).** The swings loop **Hit → Hit → Slash** ("tik, tik, whoosh"): Hit 100% ATK, Slash 150% ATK, and every swing that lands still splashes 60% of itself over the 5 × 5 square (90% ATK on a Slash). The combo restarts at Hit after 2 s without a swing; Idle and the simulator play it too. The Slash has its own pixel-hero pose (keys 4–7: a gold rising cut, 0.34 s), a longer lunge, a big damage number, a whoosh sound (`slash`), a small shake and a short hit-stop. About +5–17% Beginner damage. Heavy Strike is unchanged for now. `JOBS.md` §1b, `COMBAT-FORMULAS.md`, `PIXEL-HEROES.md`, `AUDIO.md`, wiki.
- **HIT is a main stat of Beginner gear (NIIQ).** Every Beginner piece gives HIT +m × 0.4 (starter set +20: a new Beginner goes from HIT 8 to 28, 78% instead of 58% against Nebulite), and Beginner affixes roll HIT ×3 as often. Existing pieces get it at once (stats are worked out from the item id). `ITEMS.md` §3, `EQUIPMENT-SLOTS.md` §4, wiki.

## Changes in v24h
- **Wings in back views (NE / N / NW)** lie over the cape and clothes (NIIQ): the wings grow out of the back that faces the camera, so both wings are drawn wholly over the hero instead of partly behind the cape (no gaps of cape between the far wing's feathers in any flap frame). Front and side views are unchanged.

## Changes in v24g
- **Costumes are cash items** (NIIQ). Each costume is an item (`cos_wingWhite`, `cos_staffCrystal`; `cash:1`) bought in the Shop's **Cash Shop** tab for Tokens (wings 60, staff 80, placeholders). It goes into the bag's **Cash** tab, can be kept in storage and cannot be sold. Wear it by double-click or the **Wear** button in Item Info (it leaves the bag; the one it replaces comes back); take it off from the costume slot or the Costume tab and it goes back into the bag. Old saves: bought-but-not-worn costumes become bag items.
- **Job rule:** Head, Clothes and Wings costumes fit every job; a weapon costume fits only its job, which alone can buy and wear it ("Please buy it on a Spellcaster character."). A job change sends a worn weapon costume of the old job back to the bag.
- **Wings in NE / NW** spread beside the body instead of folding over the back (the wing plane turns 25° toward the back view).
- Toasts are drawn above the tablet, so messages show while it is open. Settings → Other has a **+100 Tokens (test)** button.

## Changes in v24f
- **Frost Crystal Staff / คทาคริสตัลน้ำแข็ง in the Shop.** The weapon-costume test from v24e is now sold in the Shop's Costumes list (1,500 Bytes, placeholder) and worn from the Weapon costume slot. It is drawn only while the player is a Spellcaster (`COS.staffCrystal.job`), in place of the job's wooden staff, in all 8 directions, walking, sitting and hurt. In attack and cast poses it is swung with the hand (`frame.wpn` + `PXS.held`) and the spell flash leaves from its crystal head. Every simulated Spellcaster in town carries it.
- `PXS` moved from `costume-staff.html` into `index.html` (the sheet gets it from `costume-sync.py`). `PXH.hand` gives the hand drop of a walk frame. Shop icon: `images/costume/staff-crystal.png`; in-game GIF: `images/costume/staff-crystal-game.gif`. The Character look setting text no longer mentions the removed classic drawing.

## Changes in v24e
- **One character look: the pixel hero.** The old code-drawn hero (`drawHero8`), the v20.11 sprite sheets (`images/hero/`) and the Classic chibi option are removed, with the **Pixel hero** switch in Settings. Character look keeps My character / Male / Female. Old saves with Classic load as My character. `hero-poses.html` is gone; `hero-poses-sync.py` is now `costume-sync.py`.
- **Other players see costumes.** The 12 other players in town are drawn as pixel heroes (each a job and sex, the job's own colours) and wear costumes from their own look (`c.px.cos`); every third one wears the Wings of Pure Light. Pixel frames are cropped to their pixels and kept in a 900-frame least-recently-used cache; other players build at most 2 new frames per drawn frame (idle stands in until the rest are ready). NPCs keep the chibi.
- **Weapon costume test: Crystal Staff** (`costume-staff.html`, not in the game yet). A pixel ice-crystal staff as tall as the character for the Spellcaster: the shaft behind the hand, the crystal head with crescent blades, floating shards and sparkles in front, 6 animation frames, 8 directions. `PXH.frame` takes a new `ng` flag that hides the job's own staff. Preview GIF: `images/costume/staff-crystal.gif`.

## Changes in v24d
- **First costume in the game: Wings of Pure Light (pixel).** Sold in the Shop's Byte tab under a new **Costumes** heading for 1,000 Bytes (placeholder); bought once, worn at once. The **COSTUME** box on the tablet character card works now: the Wings slot shows the worn wings and a tap takes them off or puts them back on; the old Character window's Costume tab lists owned costumes with Wear / Remove. Looks only, no stats. State `S.cos`. See `EQUIPMENT-SLOTS.md` §7.
- **Wings on the pixel hero (`PXW`).** The pixel style chosen from the costume test is now a module in `index.html`: 8 directions, flapping 8 frames a beat, following the walk bob and the sit / kneel drop, hidden while lying dead, layered behind and in front of the hero by depth; frames are cached (about 13 ms each) and pre-built one per drawn frame. Not drawn on the code-drawn hero or the head portraits. `costume-wings.html` now takes `PXW` from `index.html` too (`hero-poses-sync.py`). See `PIXEL-HEROES.md`.

## Changes in costume test 1
- **First costume test: White Wings.** `costume-wings.html` is a preview sheet (not in the game yet) that puts one wing design on the real pixel hero (`PXH`, copied in by `hero-poses-sync.py`) in two styles, to decide which style costumes use: **Pixel** (rasterised on the hero's fine grid, 5-tone white ramp + gold, dark outer outline, 8-frame flap) and **SVG** (soft gradients, thin lines, smooth flap). All 8 directions, idle / walk, every job and sex, zoomed and at game size. Assets: `images/costume/wings-white.svg` (front view), `wings-white-idle.gif`, `wings-white-walk.gif`. See `PIXEL-HEROES.md` "Costume test".

## Changes in v24c
- **Icon-only tablet tabs.** The eight tabs at the top of My Tablet overflowed the header, so they are now icon-only buttons with colourful, animated SVG icons (profile card, bag, star, scroll, friends, shop stall, hourglass, gears). Only the open tab's icon moves; all icons are there as soon as the tablet is up. The page name shows as the tooltip. See `UI-UX.md` §32b.
- **Rare Earth boot screen.** Lifting the tablet turns its screen on to the Rare Earth logo, which flashes into the page; lowering flashes the page into the logo before the screen turns off and the tablet goes down.
- **Phones keep the old menu.** On a small landscape screen (height ≤ 540 px or width < 760 px) the REO Pad and the old windows come back instead of My Tablet.
- **Less redrawing.** Lowering the tablet keeps its page and the next lift only patches what changed; the character doll in an open window is drawn at 30 fps instead of every frame. Fixed: the screen content jumped to the centre while the tablet was lowered (a generic `.drop` class).

## Changes in v24b
- **My Tablet button.** In landscape the REO Pad (3 × 3 menu) is gone because it repeated the tablet tabs. The button at the bottom right is now called **My Tablet** (แท็บเล็ตของฉัน), is the same size as the Chat pill, and lifts the tablet straight away on the last tab used. Portrait keeps the bottom bar. See `UI-UX.md` §32.
- **Faster tablet.** It lifts in 0.42 s (was 0.62 s) and lowers at the same speed.
- **Idle Settings tab.** Idle Settings is a tablet tab just before Settings; the gear badge on the Idle button opens it (landscape). See `IDLE.md`.

## Changes in v24a
- **Character Stats:** the Base Lv / Job Lv / HP / SP bar box is gone; the page now starts with stat points, then the basic stats. Level and Job Lv still show on the character card.
- **Character Stats:** the title and guild rows at the bottom are gone. Reset sits alone at the far right and asks first; the first reset is free, then 1,000,000 Bytes each (`S.stResets`).
- **Titles (mockup):** four titles; tap the Title pill to pick one in a small pop-up. The shown title goes in front of the name as "[Title] Name" on the card and on the hero's name tag (`S.title`). Bonuses do not apply yet.
- **Costume:** the four slots are Head, Clothes, Weapon and Wings (still mockups).
- **Skills:** the tree is a 5 × 4 frame (20 tiles) that fits the tablet page. Skill Info for a tile in column 4 or 5 opens on the left so it does not cover the tile.
- **Light / Dim tablet:** every tablet page follows Settings > UI mode; a sun / moon button next to the palette switches it. See `UI-UX.md` (My Tablet).

## Changes in v24
- **Gear tiers every 10 levels.** Beginner gear at Lv 1 and Lv 10 only. Archetype gear at Lv 10, 20, 30, 40 and 50, with all five star rarities at each tier. Drops use the monster's level rounded down to a multiple of 10. The wiki Equipment tab has tier pills per class. Count: 1,320 pieces.
- **Affixes follow the base.** Physical gear (Beginner, Fighter, Ranger) rolls ATK / ATK% / CRIT / HIT and STR-DEX-AGI; magic gear (Spellcaster, Supporter) rolls MATK / MATK% / INT / SP / HP. The class's primary stat is weighted ×3. `affWeights()`, `pickAff()`.
- **Icons redesigned.** All 56 stackable items and all 60 gear designs (12 types × 5 classes) are new. Gear shows its part (head, body, weapon …) in its class palette, and the potions are coloured by what they restore. `images/items/` and `wiki.html` are regenerated from the same art.
- **Two potions:** Super Red Potion (+1,000 HP) and Super Blue Potion (+500 SP), from Ashfall monsters. See `ITEMS.md` (v24 section).
- **Open:** the Cash tab still has no items (needs a product decision); gear above Lv 50 comes later.

## Changes in v23k
- **14 equipment positions (NIIQ).** Equipment is now 12 gear types in 14 positions, in screen order: Head, Overhead, Aura, Face / Body, Arm / Mainhand, Offhand / Leg, Foot / Right-Wrist, Left-Wrist, Right-Finger, Left-Finger. Overhead and Aura are new (names, art and stats for all 5 classes, they drop); Lower Headgear became Arm-gear (gloves) and Garment became Leg-gear; bracelets and rings fit either side (the free side first). Old saves are migrated on load (ids and worn keys), stats per piece unchanged. Starter / archetype sets give every type except Overhead and Aura. `EQUIPMENT-SLOTS.md`, `ITEMS.md`, wiki.
- **Tablet character card redesign (NIIQ reference).** 4 × 5 grid of worn slots around the hero (4 top, 3 + 3 sides, 4 bottom), CP under the hero, Job Lv under the Lv pill, a COSTUME box and a Title row (both mockups). The phone Character window uses the same 4 × 5 board. `UI-UX.md` §17, §32b.
- **Stars on worn slots (NIIQ).** The tablet's worn slots show their stars along the bottom like the inventory cells (they only had a rarity bar).
- **Double-click to take off (NIIQ).** Double-click (double-tap) a worn piece, on the card or on its Item Info icon, to unequip it.
- **Redeploy.** The merge of the v23k equipment update reached `main` but GitHub Pages never built it (no Pages run for that commit), so the site kept serving the previous version. This note ships as its own commit so Pages builds and deploys the current `main`.
- **Roomier Item Info column (NIIQ).** On the tablet, Item Info (Inventory column and the drawer) no longer packs everything in one tight card: icon + name / tags / REQ on top, LOCK under the icon, the stat table in its own box with taller rows, the set lines, the price on the left and the buttons at the bottom, with 12 px between parts. Sizes are unchanged (not zoomed). `UI-UX.md` §32b.

## Changes in v23j
- **Inventory cells 56 × 56 (NIIQ).** The tablet Inventory now uses fixed 56 × 56 px item cells in 6 columns (5 rows fit, 30 dashed cells by default) instead of 5 × 4 stretched cards; icons stay 34 px, the stars are smaller (9 px) so five fit, and the selected filter chip no longer loses its bottom shadow. `UI-UX.md` §32b.
- **Phone Inventory cells 56 × 56 (NIIQ).** The phone Inventory window (light window) now uses fixed 56 × 56 px cells too (still 5 columns, 2 px rarity border, spread across the width), with 9 px stars so five fit; Storage is unchanged. `UI-UX.md` §17, §18.
- **Phone Character slots 56 × 56 (NIIQ).** The worn-equipment slots in the phone Character window are now 56 × 56 px (were 64), with 9 px stars; the doll is capped at 194 px so it no longer runs into the CP box. The tablet's character card already used 56 px slots. `UI-UX.md` §17, §18.
- **Smaller Lv / +N islands on phone Character slots (NIIQ).** At 56 px the `Lv N` and `+N` corner islands overlapped (up to 12 px with `Lv 100` and `+15`); they are now 8 px / 9 px with tighter padding and keep about 5 px apart in the worst case. `UI-UX.md` §22.
- **No more icon flicker on hover (NIIQ).** The tablet page was rebuilt from scratch every few ticks while HP / SP / EXP changed, so the icon under the mouse was replaced and blinked (and lost its tooltip). Live updates now patch only what changed (`setHTML`), on the tablet and in the old windows. `UI-UX.md` §32b.
- **Swipe, no scroll bars (NIIQ rule).** The tablet Inventory showed two scroll bars (the grid and the page both scrolled); now only the page scrolls. New rule for the whole game: no visible scroll bars; anything that scrolls is swiped (touch natively, mouse / pen by dragging, wheel still works). `UI-UX.md` §33, `REO-INSTRUCTIONS.md` §5, wiki.
- **Tablet screen turns off when closed, on when opened (NIIQ).** Lowering My Tablet now first turns its screen off like the REO Pad (dark, a bright line collapses), then it swings down. Lifting it swings it up with a dark screen that turns on the same way, faster (0.22 s). `UI-UX.md` §32b.

## Changes in v23i
- **Menu tablet (NIIQ, test).** In landscape the 3 × 3 menu now sits on a tablet, REO Pad. Lifting it swings it up from the screen edge, the screen turns on and the buttons pop in; lowering it turns the screen off and swings it down, leaving a "Menu" button. New sounds `padUp` / `padDown`. Portrait keeps the bottom bar. `UI-UX.md` §32, wiki.
- **Tablet windows (NIIQ, test).** In landscape the eight menu pages open on one big tablet held in both hands ("My Tablet"): tabs along the top, character card on the left (worn slots on Character and Inventory), the page on the right. New layouts for Inventory, Status and Character; Skills, Quests, Social, Shop and Settings keep their content in the tablet's colours for now. It swings up on open and down on close; the hotbar stays usable. Portrait keeps the old windows. `UI-UX.md` §32b, wiki. Follow-up: the character card is the narrow one on every page; Inventory has three columns (worn slots / items / Item Info); item cards lost the rarity-coloured ring. Then: Character and Status merged into one tab, Character Stats; worn slots are rounded squares; item cards back to 72 px with readable stars; a palette button next to "My Tablet" sets the frame and screen colour and pattern (`S.tabSkin`). Last: the hands are gone (the tablet only swings up and down); Inventory always shows 5 × 4 items; the tabs and title follow the colour set, with five light screen colours added. Then: the item grid fills the page (5 columns × 4 rows sharing its width and height, 10 px gaps, dashed empty cells), item icons are 34 px like the worn slots, the Thai name of Inventory is now "ไอเท็ม" (was "คลังของ"), and the Item Info column is flat (no soft shadow).

## Changes in v23h
- **Pixel hero faces redrawn at the fine resolution (NIIQ).** Eyes, nose, mouth and blush now use the 96 × 128 grid instead of 2 × 2 blocks: arched lashes, catch-lights on both eyes, a 4-tone iris, a small nose and a mouth with a lip, in the front, SE / SW and side views (blinks too). See PIXEL-HEROES.md.

## Changes in v23g
- **Pixel hero drawn at 2× resolution (NIIQ picked option B: thin outline).** The `PXH` sprites keep their 48 × 64 design but are rasterised at 96 × 128 (`R` = 2), so helmets, pauldrons, hats, staffs and shields have smooth curves and the outline is half as thick. Eyes, mouths and trims are still 2 × 2 blocks. On-screen size is unchanged. Frames build in about 6 ms (masks scan only their bounding box); the frame cache is capped at 300. See PIXEL-HEROES.md.

## Changes in v23f
- **Beginner gear now drops (NIIQ).** Before this, gear drops picked only the four archetypes, so Beginner gear never dropped. Monsters Lv 1–20 (Elite +2; Fields 01–03 and Gadolith) now give Beginner gear for 25% of their gear pieces; the other 75% split evenly over the archetypes. Above Lv 20 nothing changes. Also applies to the party drop bonus and offline idle. Gear drop chances (3% / 12% / boss 2) are unchanged. `ITEMS.md` §4, wiki Items.

## Changes in v23e
- **New EXP tables (NIIQ).** Base EXP to next level is hand-set for Lv 1–9 (55 → 500), then grows by bands of ten: `200 × 3^k + (lv % 10) × 100 × 3^(k−1)` (Lv 10 = 600, 20 = 1,800, 30 = 5,400). Job EXP to next is `0.6·jl³ + 6·jl² + 125·jl − 70` rounded to 10 (Job Lv 1 = 60, 10 = 2,380, 49 = 91,050). Replaces `60 × lv^1.5` and `20 × jl^1.5`. Saved EXP is kept; extra EXP levels up on the next kill. `CORE-LOOP.md` §3.

## Changes in v23d
- **Beginner basic attack is snappier (NIIQ).** The melee swing now plays in 0.22 s (was 0.32 s, starting partway through a 0.36 s clip): a 50 ms wind-up, 75 ms strike, 95 ms follow-through and 80 ms recovery (was 220 / 90 / 120 / 220). The step-in lunge is quicker and longer (0.16 s, 10 px, fast in and eased back) and a small white impact spark pops on a hit; the 5 × 5 splash square flashes for 0.22 s. Other archetypes keep their timings. `PIXEL-HEROES.md`, `UI-UX.md` §hero poses.
- **Skill Info no longer crashes on Basic Skill or a passive.** Tapping Basic Skill (or any skill with no active data) threw "Cannot read properties of undefined (reading 'vct')" and left the panel empty; the timing table is now built only for active skills. `UI-UX.md` Skill Info.
- **Combo damage numbers stay packed.** Rows of a stack now share the first row's spot and rise together, so the gap no longer grows when the monster walks between hits. `UI-UX.md` §14a.

## Changes in v23c
- **Spellcaster skills: no cast, no Global Delay (NIIQ).** Every Spellcaster skill goes off at once: VCT, FCT and Global Delay are gone, only the Skill Cooldown is left. **Fire Bolt** CD 2 s, Lv 2 gap 0.4 s, every fireball splashes a flat 70% MATK on a 5 × 5 square (was 50% of the fireball on 3 × 3). **Freezer** is now Self Cast: 1–5 waves of cold 0.3 s apart on the 5 × 5 square round the caster, 110 / 230 / 350 / 470 / 600% MATK in total, CD 1 s (its Frozen-only splash is gone). **Lightning Spear** 2–10 spears of 120 / 240 / 360 / 480 / 600% MATK **each** (NIIQ: per spear), CD 3 s. **Petrifaction** 1–5 waves 0.1 s apart on the 7 × 7 round the caster, 110–600% MATK in total, CD 1.5 s. **Overload Energy** keeps CD = duration, no cast. Mana Flow and Elemental Attunement unchanged. The Skill Info "In details" table now shows only the columns a skill uses (CD, plus Gap for multi-hit spells). Freezer's square round the caster is confirmed. The other archetypes lose cast and Global Delay later, one at a time. Simulator, Lv 30 (3 seeds): 65 kills alone, 201 in packs of 3 (Supporter 180, Ranger 127, Fighter 98), Lv 35 Elites 53 → 62; CP 1,024 → 945 (`SKILL-SPEC.md` §3h). **Skills Tree:** an unmet skill requirement shows a lock icon under the tile instead of a wide name pill; tapping it shows the requirement (toast + Skill Info). Docs: `SKILL-SPEC.md` §1, §3–3h, §5, §7; `ARCHETYPES.md`; `COMBAT-FORMULAS.md` §2b, §5; `UI-UX.md` §26; wiki.

## Changes in v23b
- **Damage-number font presets.** Settings > Graphic > Damage numbers has two presets, Combo (first button) and Classic (default), plus Small / Medium / Large and a live preview. Saved as `S.dmgFont` / `S.dmgSize`; unknown values fall back to Classic / Medium. **Combo:** chunky slanted Lilita One digits drawn one by one with a white and a dark rim and a gradient by hit colour (pink normal, gold critical, orange Overload, blue weak point, purple damage taken); quick hits on the same monster stack upward in rows, and the CRITICAL! / OVERLOAD! word sits over the top of its number in the same style, in all three languages. `UI-UX.md` §14a, wiki.

## Changes in v23a
- **Main quest: Field 01 ×5, Field 03 Scandium Crystals.** Chapter 4 now needs 5 kills in Field 01. Chapter 8 (was 3 kills in Field 03) is a new `gather` objective: 20 Scandium Crystals glow around Field 03; standing on one fills a 2 s gather bar (moving cancels it), then gives a `qi_scan` quest item (carry 2 at most), and the crystal regrows somewhere else. Chapter 9 hands both to Lumi. Saves need no migration (same chapter count). Docs: `QUESTS.md`, `FIELD-03.md`, `ITEMS.md`, wiki.
- **Starting potions: 50 / 50.** A new character starts with 50 Red Potions and 50 Blue Potions (was 3 / 2). Old saves are not topped up. Docs: `ITEMS.md` §2, wiki.
- **Login screen: galaxy background.** The floating crystal shards are replaced by an animated galaxy canvas (`GX`, `.au-gx`): nebulae, a turning spiral galaxy, twinkling and shooting stars, and the ringed planet Rare Earth drifting across the screen every 70 s on a loop. Still frame under reduced motion; stops once the game starts. Docs: `UI-UX.md` §8.
- **Character creator: galaxy background + pixel hero.** Same galaxy canvas as the login screen (`AUTH.galaxy`). The preview is now the pixel hero of the current job (`ccPx`); the steps are Gender → Hair colour → Eye colour → Name (hairstyle and outfit follow the job). Confirming turns the Pixel hero on, and `S.pxHero` now defaults to on. Docs: `UI-UX.md` §28 / §28b, `PIXEL-HEROES.md`, wiki.

## Changes in v23
- **Beginner basic attack splashes.** Every Beginner basic attack deals 100% ATK to the target and 60% ATK to every other monster in the 5 × 5 square round it (only when the main hit lands; splash hits cannot crit). Code: `ARCH.beginner.basic.splash` / `splashR` (2.5), in `basicAttack` and the idle simulator. Details in `JOBS.md` §1b and `COMBAT-FORMULAS.md`.
- **Walk speed +20%.** The player walks at **4.32 tiles/s** (was 3.6), `PLAYER_SPEED`. Accelerator (+25%) and Soaked (×0.65) still multiply it. The idle simulator uses the same speed.

## Changes in v22m
- **Pixel hero: sit, hurt and death (NIIQ).** Sitting lowers the body into a lap (side view: knees forward). Taking damage flashes white with red sparks, then the body recoils with the eyes shut. Dying: red flash → drops to the knees → falls backward → lies on its back with a puff of dust, instead of the old tipped-over rotation. Every job, sex and direction. Details in `PIXEL-HEROES.md`.

## Changes in v22l
- **Pixel-art heroes (NIIQ, test).** New switch **Settings > Graphic > Pixel hero** (`S.pxHero`, off by default). When on, the player is drawn as a 48 × 64 pixel sprite instead of the code-drawn hero (or sprite set / classic chibi), also in the portrait and HUD avatar. Outfit and hairstyle follow the job: Beginner (blue), Fighter (red), Ranger (green), Spellcaster (purple), Supporter (yellow), male and female. With the **My character** look the creator's hair and eye colours recolour the sprite; with Male / Female the job's own colours and that sex are used. 8 directions (SW / W / NW mirror SE / E / NE), 4 walk frames, blink, and each job's attack frames with effects (knife arc, greatsword arc with sparks, arrow, fireball and magic circle, holy halo and healing crosses). Spell casting holds a charge frame. Sitting, hurt and death use the idle frame (death keeps the tipped-over rotation). Frames are cached; the rest of the look is pre-rendered one frame per drawn frame. See `PIXEL-HEROES.md`.

## Changes in v22k
- **Hero head from the side (NIIQ).** In the 3/4 views (SE, SW) and the side view (E, W) the face no longer looks like a mask: the face and skull share one outline and one skin gradient. In 3/4 views the hair now covers the back of the head behind the ear, with a hairline curving in front of the ear, for every hairstyle; spiky / upright get nape tips; the bald head has no seam; the afro gets an outline behind the jaw. `UI-UX.md` §28.
- **`costume-wings.html` / `costume-staff.html` / `costume-warden.html`** (repo root): costume preview sheets on the real pixel hero. `costume-sync.py` copies `PXH`, `PXW`, `PXS`, `PXK`, `PXL` and `PXM` into them from `index.html`; run it after any change to the pixel hero or a costume. (`hero-poses.html`, the code-drawn hero sheet, was removed in v24e.)

## Changes in v22j
- **Spellcaster rebalance (NIIQ).** **Fire Bolt** 120 / 130 / 140 / 150 / 160% MATK per fireball (120–1,600% in total), FCT 0.5 s at every level, Lv 5 gap 0.1 s and SP 32, Global Delay 0.5 s. **Freezer** FCT 0.2 + VCT 0.5 s, splash 5 × 5. **Lightning Spear** 100–180% MATK per spear, SP 30 / 34 / 38 / 42 / 46, FCT 0.5 + VCT 1 s, Global Delay 1 s (Lv 5 cast at Lv 30: 2.6 s → 1.1 s). **Petrifaction** 100–140% MATK, VCT 0.5 s. **Overload Energy** needs Elemental Attunement Lv 5, 13 × 13, VCT 0.5 s, lasts 20–100 s with the same cooldown. **Elemental Attunement** also gives MATK +2% per level. Mana Flow unchanged. CP Lv 10 / 20 / 30: 233 / 546 / 971 → 265 / 561 / 1,024 (`SKILL-SPEC.md` §3–3g, `ARCHETYPES.md`, `COMBAT-FORMULAS.md` §5, wiki).

## Changes in v22i
- **Archetype Supporter skills** (NIIQ): the prototype kit (Holy Light, Blessing, Sanctuary, Divine Grace, Guardian Aura, overheal Grace shield) is replaced by **Edict of Collapse / Edict of Radiance** (Lv 1 passives, only one can be learned: melee physical hits from MATK with +50% attack speed, or a 100% MATK Holy Radiance from 9 tiles), **Heal** Lv 1–10 (new formula, kept out of player text; self + party 7 × 7), **Teleport** Lv 1–2 (random spot / nearest town), **Cloud Flare** Lv 1–5 (5 × 5 holy ground magic, 1–5 beams × 120–160% MATK), **Accelerator** Lv 1–10 (walk +25%, AGI, attack speed) and **Star Bless** Lv 1–10 (All Stats, HIT). Without an Edict the Supporter swings the mace in melee. Old saves get the removed skills' points back; hotbar slots clear. `SKILL-SPEC.md` §3v–3ab, `ARCHETYPES.md`, `COMBAT-FORMULAS.md` §4.
- Advanced icons for all seven skills (Cloud Flare uses NIIQ's own animated SVG art) and a full effect set: column of light + seal (Heal), atom break-up (Teleport), storm cloud + falling beams on a gold circle (Cloud Flare), racing cyan rings (Accelerator), a galaxy sinking into the hero (Star Bless), Radiance / Collapse basic hits, auras while the buffs last. Buff column entries. Text en / th / jp. `UI-UX.md`.
- Idle Settings → Teleport: "Warp with Teleport skill" works now (Teleport Lv 1 before Fly Wings). `IDLE.md`.
- ⚠ Accelerator Lv 4 read as AGI +6 (NIIQ's table says +3). ⚠ Balance: Supporter CP 217 / 407 / 699 → 405 / 657 / 953; on packs of 3 it now out-farms every role (127 kills vs Spellcaster 108). `SKILL-SPEC.md` §3v.

## Changes in v22h
- **Forbear → Logging** (NIIQ): Forbear leaves the Fighter. New **Logging** (Self Cast Lv 1–10, needs Timber!! Lv 3, SP 20–50, VCT 5 s, CD 10–100 s): for 10–100 s every Timber!! that hits adds a Timber Logging; at 2–5 logs (rev. 2: max 5 so a bundle does not take long) they are bound and hurled at the target for logs × 20–350% ATK on a 5 × 5 square (no crit; Lv 10: 1,750%), then a new bundle can start; logs left when the buff ends are lost. Momentum's idea moves onto Timber!!. Old saves get Forbear's points back.
- Advanced icon (a bundle of logs tied with glowing green ropes flying at a 5 × 5 grid) and a **green hologram** effect set to go with Timber!!'s cyan one: wind-up with logs appearing round the Fighter, logs circling while they build, then the bundle is bound, hurled and smashes the 5 × 5. Buff column shows the log count. Text en / th / jp. `SKILL-SPEC.md` §3u, `UI-UX.md` §31.
- Read as: a bundle every time the limit is reached (the buff keeps running). The flinch from v22e stays although Forbear is gone (NIIQ: keep it for now).
- Balance: Fighter CP 692 / 1,067 / 1,496; Ruins DPS 174 → 214.

## Changes in v22g
- **Old Fighter skills removed** (NIIQ): Power Strike, Whirlwind Cleave, Crushing Blow, War Cry and Iron Body are out of the Fighter tree, and with them **Momentum** (basic hits no longer build stacks). The Fighter now has Weapons Mastery, Shield Mastery, Timber!!, Gaslighting and Forbear. Old saves get those skill points back; their hotbar slots clear. Fighter intro text (Archetype Helper, mechanic line) updated in en / th / jp; wiki and docs updated.
- ⚠ **Balance:** Fighter CP Lv 10 / 20 / 30 = 634 / 1,038 / 1,469 (v22e 705 / 1,173 / 1,712; Ranger 510 / 789 / 1,196). Packs of 3: 72 → 66 kills. `SKILL-SPEC.md` §3t.

## Changes in v22f
- **Buff column:** buffs and debuffs are now big icons in a column under the player card, with a countdown on each icon and a badge for stacks / hits; click one for a popover with its name, Buff or Debuff, what it does and time left. Herbs and Forbear are listed too. `UI-UX.md` §31.
- **Monster status chips** under the HP bar of the monster panel (Stun, Freeze, Petrifaction, Burning, Gaslighting, with seconds left; click for details).
- **Gaslighting!** shows the full skill name once over the area.
- **Illustrated status icons:** buffs and debuffs (player column and monster chips) use full-colour pictures (skill icons, herb art, new Momentum / Burning / Slow / Stun pictures) in a gem frame with a clock sweep for the time left. `UI-UX.md` §31.

## Changes in v22e
- **Five Fighter skills** (from NIIQ, `SKILL-SPEC.md` §3o–3t): **Weapons Mastery** (passive Lv 1–10, ATK +4 per level; replaces Weapon Mastery +20 ATK +5 HIT), **Shield Mastery** (passive Lv 1–10, with a shield: STR / VIT +Lv, DEF +2% × Lv, attack speed −2% × Lv), **Timber!!** (Lv 1–10: 130–400% ATK, HIT +5–50, 70% on 3 × 3 round the target, 20% Stun 3 s, VCT 0.5 s, GD 0.5 s, CD 1.5 s, SP 8 / 15), **Gaslighting** (Lv 1–10: ground 3 × 3, non-boss monsters turn on you, soft DEF −10–55%, their ATK +5–32%, 5 / 10 s, SP 4–13), **Forbear** (Self Cast Lv 1–10: no flinch for 10–37 s or 7 hits, MDEF +1–10%, SP 10, CD 10 s; needs Gaslighting Lv 3). New icons, Skills Tree rows, Skill Info lines, text in en / th / jp. The old Fighter skills stay.
- **Flinch** (new, every archetype): a physical monster hit stops the player's feet for 0.3 s. Forbear removes it.
- Fighter AI (Idle built-in choice, simulator): Forbear while fighting, Gaslighting on a pack, Timber!! before Power Strike. Gaslighting can go in the Idle attack skill set.
- ⚠ Read as: Gaslighting lowers **soft DEF** (from VIT) only; Forbear MDEF is %; Gaslighting range 9 tiles (not in the spec).
- **Timber!! effect** (no spell circle): during the 0.5 s wind-up the Fighter raises the weapon, embers rush in, a gold aura rises, pebbles hop, and a hologram log forms high over the target; on release the log drops (0.15 s), damage lands on impact with a flash over the 3 × 3 square, a shockwave, ground cracks, dust and a small screen shake, then the log breaks into light. `UI-UX.md` §27.
- Balance: Fighter CP Lv 10 / 20 / 30 = 705 / 1,173 / 1,712 (was 598 / 1,090 / 1,576). Shield Mastery Lv 10 (−20% attack speed) costs pack damage: packs of 3 87 → 72 kills. `SKILL-SPEC.md` §3t.

## Changes in v22d
- **No Arrow:** 20 / 16 / 12 / 8 / 4 Bytes per arrow (was 20 / 18 / 15 / 13 / 10). At Lv 5 the Ranger now makes Bytes on every map.
- **Ranger Mastery:** range +1 tile at Lv 1, 6 and 10 (Lv 10: range 9 → 12). Skill text en / th / jp.
- Aim Strike stays at SP 10 (the new spec sheet listed SP 12–20; ⚠ to confirm). Balance: CP unchanged (510 / 789 / 1,196); the Ranger is still ~24% under the Fighter. `SKILL-SPEC.md` §3n.

## Changes in v22c
- **Player range is a square, like RO** (NIIQ): basic attacks, skills, the pick-nearest target and the Idle / AI range checks use `max(|dx|, |dy|)` (`rdist`) instead of a straight line. Range 9 = the 19 × 19 tiles round the player; diagonals reach as far as straight lines (before: a circle, about 6 tiles on a diagonal). Monsters are unchanged. `COMBAT-FORMULAS.md`, `SKILL-SPEC.md` §1, wiki.

## Changes in v22b
- **Old Ranger skills removed** (NIIQ): Double Strafe, Arrow Shower, Piercing Shot, Evasive Leap, Eagle Eye and Steady Aim are out of the Ranger tree. The Ranger now has No Arrow, Ranger Mastery, Focusing, Aim Strike and Aiming Shower. Range 12 → 9 and no distance bonus (they came from Eagle Eye / Steady Aim). Old saves get those skill points back; their hotbar slots are cleared. Ranger intro text (Archetype Helper, mechanic line) updated in en / th / jp; wiki and docs updated.
- ⚠ **Balance:** Ranger CP Lv 10 / 20 / 30 = 510 / 789 / 1,196 (v22a 656 / 1,044 / 1,761; Fighter 598 / 1,090 / 1,576); Ruins DPS 138. Details in `SKILL-SPEC.md` §3n.

## Changes in v22a
- **Ranger balance (NIIQ):** Aim Strike VCT 1 → 0.5 s, Global Delay 2 → 1 s, cooldown 2 → 1 s, **SP 10 at every level** (was 12–20; damage and split unchanged). Aiming Shower cooldown 2 → 1 s.
- **Ranger AI (Idle built-in choice and simulator):** Aim Strike first only when 2+ monsters are close (splash); against one target Double Strafe comes first (more damage per SP), then Aim Strike.
- Ranger CP Lv 10 / 20 / 30 = 656 / 1,044 / 1,761 (Fighter 598 / 1,090 / 1,576); Ruins DPS 200 (Fighter 181, Spellcaster 200). `SKILL-SPEC.md` §3m, §3n.

## Changes in v22
- **New map: Ashfall Ruins / ซากอารยธรรมพรอมีเธีย** (`ashfall`, `FIELD-ASHFALL.md`), through a new **south portal on Road to the Ruins** (Lv 40+ and CP 6,000+, recommended CP 9,000, two "Monster Lv.40+" signs). The ruins of Promethea, buried by a volcanic eruption that also spewed rare earth veins: ash ground, lava fissures (palette-coloured chasm tiles), lava pools, glowing rare earth veins (`vein`), broken columns, a boss arena and the Sealed Caldera Gate (`bgate`). Music `ashfall`.
- **Three aggressive monsters, ~3× Road to the Ruins**, fast (chase 3.2–4.2 tiles/s) and far-seeing (aggro 6.5–8, Elites +1): **Scoria Hound** (Lv 42, melee pack hunter), **Cinderbow Revenant** (Lv 45, **ranged 7 tiles**), **Pyroclast Magus** (Lv 48, **magic 6 tiles**: never misses, armor does not help, MDEF does). Five new monster skills, some magic (`MSK.*.mg`). New monster fields `rng` and `mag`; `monShoot`, `magDmg` (`COMBAT-FORMULAS.md`).
- **Boss: Magma Gatekeeper** (Lv 55, 120,000 HP): Caldera Slam, Magma Gate, enrage below 30% HP. Boss code is generic now (`slam`, `warnK`, `enrage`, `heart`, `downK`, `sysK`, `col` per boss; boss music on any map with a boss; Map Info Boss tab rewards per boss).
- 7 new items (rare earth ores Neodymium / Samarium / Promethium, Scoria Fang, Revenant Ash, Pyroclast Glyph, quest item Caldera Heart), 3 hunts, Elite Hunt: Ashfall, Boss Hunt: Magma Gatekeeper. Map Info Monster tab shows Fast / Ranged / Magic. World Map node beside Ruins. Text in en / th / jp.
- Wiki: new map, monsters, boss section (both bosses), hunts for Geosyncline / Ruins / Ashfall; new images in `images/monsters` and `images/maps`. `window.__reo.monPortrait` renders a monster sprite for wiki images.

## Changes in v21h
- **Aim Strike is an attack skill again, toned down** (new spec from NIIQ, `SKILL-SPEC.md` §3m): one arrow of 100–200% ATK **in total**; a 20–38% chance to split into 2 arrows (Lv 1–5) or 3 (Lv 6–10) that **share** that total; each arrow splashes 50% of its share on 3 × 3; crit chance ×0.5. SP 12–20, FCT 0.5 s, VCT 1 s, Global Delay 2 s, cooldown 2 s. The v21g buff is gone.
- **Aiming Shower:** FCT 0.5 s, VCT 0.5 s, Global Delay 0.1 s, **cooldown 2 s** (was FCT 0.1 s, CD 0).
- **Balance:** Ranger CP Lv 10 / 20 / 30 = 637 / 1,023 / 1,708 (Fighter 598 / 1,090 / 1,576), Ruins DPS 185 (v21g 407). Aim Strike is now slightly below just shooting against one target (the cast stops basic attacks); it pays off on packs.

- **Deploy note (2026-11-25):** the first Pages deploy of v21h failed with HTTP 500 during GitHub's incident ("degraded experiences across GitHub products", high database load, from about 16:08 UTC); run #62 stayed queued and could not be cancelled. This entry is a new commit on main so Pages builds and deploys v21h again. No game code changed.

## Changes in v21g
- **Aim Strike is now a Self Cast buff** (new spec from NIIQ, `SKILL-SPEC.md` §3m). For 60–150 s, every basic shot has a 20–38% chance to split in mid-air into 2 / 2 / 3 / 3 / 4 / 4 / 5 / 5 / 6 / 7 arrows of 100–200% ATK each (0.1 s apart, crit chance ×0.5); every arrow splashes 50% on a 3 × 3 area. SP 60–150, FCT 2 s, Global Delay 2 s, cooldown = duration. The v21f burst (a full SP bar in 1 s) is gone. Idle and the simulator keep the buff up; buff icon in the status island; text in en / th / jp.
- **Balance:** Ranger CP Lv 10 / 20 / 30 = 654 / 1,056 / 1,996 (v21f 640 / 1,065 / 1,614; Fighter 598 / 1,090 / 1,576). ⚠ At Lv 10 a basic shot under the buff averages ~6× a normal shot: Ruins DPS 407 (Fighter 181, Spellcaster 200). Ideas in `SKILL-SPEC.md` §3n balance check.

## Changes in v21f
- **Five new Ranger skills** (from NIIQ, `SKILL-SPEC.md` §3i–3n; the old Ranger prototype skills stay): **No Arrow** (passive Lv 1–5: Byte arrows, 20 / 18 / 15 / 13 / 10 Bytes per arrow shot, no Bytes = no shot), **Ranger Mastery** (passive Lv 1–10: DEX, HIT, AGI +Lv), **Focusing** (Self Cast Lv 1–10: DEX and AGI +3–12% for 60–240 s, SP 25–70), **Aim Strike** (Lv 1–10: 100–200% ATK arrow, 20–40% chance to split into 2–7 arrows 0.1 s apart, 50% splash on 3 × 3, crit chance ×0.5, SP 12–25, GD 0.1 s), **Aiming Shower** (Lv 1–10: 160–250% ATK, pushes the target 2 tiles back incl. bosses, SP 20, FCT 0.1 s, GD 0.1 s). New **skill requirements** (`SKREQ`): the four need No Arrow Lv 1 / 3 / 5 / 5; locked tiles show what they need, Skill Info has a Requires line. Text in en / th / jp.
- **Fix: the Status window showed no bonus from Ranger Mastery / Focusing.** The green "+N" next to each base stat counted only gear and Blessing; it now shows everything on top of the base stat (gear, Blessing, Ranger Mastery, Focusing), read from the derived stats. The bonuses always applied in combat.
- **Arrows look like arrows** (`arrowDraw`): every Ranger shot is an arrow turned along its arc; Byte arrows glow pale gold with a sparkling trail (`UI-UX.md` §30). New icons for the five skills.
- **Balance:** Ranger CP Lv 10 / 20 / 30: 457 / 861 / 1,354 → 640 / 1,065 / 1,614 (Fighter 598 / 1,090 / 1,576), mostly from Ranger Mastery. ⚠ Aim Strike can empty a full SP bar in about 1 s (~9,000 damage at Lv 30), and No Arrow costs more Bytes than Field 01–02 pay. Details and suggested fixes in `SKILL-SPEC.md` §3n, `ECONOMY.md` §5; idle / offline arrow cost in `IDLE.md`.

## Changes in v21e
- **Fire Bolt: splash + Burning.** Every fireball that hits also does 50% of its MATK as Fire to the other monsters in a 3 × 3 square round the target, and each cast has a 30 / 40 / 50 / 60 / 70% chance (by level) to set the target **Burning** (burns for 10% MATK Fire every second, Water hits it +50%, it keeps moving; a Freeze puts it out). **Freezer: splash** of 50% MATK Water on a 3 × 3 square while the target is Frozen. New `STATUS.brn`; statuses now say whether they hold the monster (`hold`). Skill text and Skill Info updated in en / th / jp. CP (Lv 10 / 20 / 30): 236 / 496 / 922 → 233 / 546 / 971 (`SKILL-SPEC.md` §3, §3e, §3h; `COMBAT-FORMULAS.md` §5).
- **Status looks.** Frozen monsters turn icy blue inside ice crystals, Petrified ones turn to cracked grey stone, Burning ones glow orange in flames with embers and smoke, and stunned ones get circling stars. Ice shatters and stone crumbles when the status ends (`UI-UX.md` §29).

## Changes in v21d
- **Death crumble effect.** A dying monster breaks into shards in its colour that scatter and float up, then curve into the player with glowing trails and flash on arrival (~1 s). Normal 22 shards, Elite 38, boss 70 (half on Low graphics). A soft whoosh + rising sparkle (`absorb`, bigger `absorbbig` for Elites and bosses) plays as the shards arrive. See `UI-UX.md` §15b, `AUDIO.md`.

## Changes in v21c
- **Monster packs.** Every hunting map (Field 01–03, Geosyncline, Ruins) keeps its scattered monsters and now also has 3 packs, one per kind: 6 of the weakest kind, 5 of the middle, 4 of the strongest. A pack stays within 2.5 tiles of its centre (wanders 3 tiles), respawns there, and the whole pack (within 10 tiles) charges when one member is hit or spots you. Code: `PACK_*`, `packSize`, `packSpot`, `packAggro` next to `newMon`. Docs: the five `FIELD-*.md` files, wiki Monsters.

## Changes in v21b
- **The Idle buff skill set rotates too**, like the attack set: after slot n comes slot n+1 (wrapping); a buff that is still running (more than 1 s left) is skipped.

## Changes in v21a
- **Fix: the Idle attack skill set only cast one skill.** The set now rotates (after slot n comes slot n+1, wrapping; a skill that is not ready is skipped), so Petrifaction + Fire Bolt goes Petrifaction > Fire Bolt > Petrifaction … Self-area skills (Petrifaction) were never cast from range because no monster stood inside the area; Idle now walks in first (the pending-skill walk also handles skills without a range).

## Changes in v21
- **Idle Settings built** (gear badge on the Idle button): six tabs, Target · Combat · Recovery · Warp · Loot · VIP, saved in `S.iset`. Chosen targets (5 slots per map, no bosses, Elites count as their kind), fight back when attacked, stop timer; basic attack switch (forced on when skill attacks are off) and four 9-slot skill sets (attack, buff, healing, movement) with level picks; sit to rest; HP / SP potions with order and 5–95% bars; 5 buff-item slots re-used when the buff ends; Fly Wing when nothing is in sight for 3 s; return to town when full; loot filter (usable, gear by ★ / archetype / level, other; quest items always); VIP auto-buy Fly Wing and auto Pocket Dimension (errands keep Idle running). Teleport skill and auto resurrection are mockups. The boss / Elite switches and the auto-idle row are gone from this window. Offline idle uses the chosen targets and the loot filter. Details: `IDLE.md` "Idle Settings".
- **Minimap Return to town now costs** the World Map price to Town (150 Bytes per map passed); the tooltip shows it.

## Changes in v20.18
- **Spellcaster spells rebalanced, all Lv 1–5.** **Fire Bolt** 1 / 3 / 5 / 7 / 10 fireballs of 120% MATK, SP 12 / 17 / 22 / 27 / 40, FCT 0.5–1.0 s (VCT 0), Global Delay 1 s; every fireball always falls even after the target dies, and no basic-attack bolt leaves the hand as a spell goes off. **Frost Nova → Freezer** (1 enemy, 110–200% MATK Water, Freeze 35–75%). **Lightning Spear** is ground magic: 2–10 spears of 100% MATK Wind on a 5 × 5 area, FCT 1.5 + VCT 1.0–1.8 s, GD 2 s. **Stone Spike → Petrifaction** (Self Cast, 7 × 7 around the caster, 75–100% MATK Earth, Petrifaction 30–75%). New status debuffs: Freeze (Wind +50%) and Petrifaction (Fire +50%) stop the monster; time, resistance and boss immunity are placeholders (⚠). New icons for the four spells. Old saves keep their levels (Fire Bolt above 5 drops to 5, points come back). The simulator now picks spell levels itself; Spellcaster CP at Lv 30 without gear 1,158 → 922. Bigger casting circles: a magic circle under the feet and a larger one at the hands while casting (`UI-UX.md` §27). See `SKILL-SPEC.md` §3, §3e–3h, `ARCHETYPES.md`, `COMBAT-FORMULAS.md` §5, `UI-UX.md`.

## Changes in v20.17a
- **Fix: inventory Sort crashed** ("loc is not defined"). `sortInventory` now builds its name-compare locale from the current language (`ja` for Japanese).

## Changes in v20.17
- **Character creator + code-drawn hero.** After login / register / guest, a save without an appearance opens a character creator in the login screen's style: gender, 7 hairstyles per gender, 8 hair colours, 6 eye colours, 5 outfit colours (Standard is the default) and the character name, with a live preview (Stand / Walk, turn through 8 directions). Saved as `S.app`; a new name is also written to the session and account (`AUTH.rename`). The main character is now drawn in code (`drawHero8`) in 8 directions with idle, walk, sword attack, cast, bow (Rangers), sit, hit (new `player.hurtT`) and death poses; it is the new default look (`S.look="custom"`). The sprite sets and classic chibi stay in Settings > Graphic > Character look; Settings > Graphic > Appearance > Edit reopens the creator. All text in Thai, English and Japanese. See `UI-UX.md` §28, `ACCOUNTS.md` §4b.

## Changes in v20.16
- **Illustrated skill icons.** All 28 skill icons are redrawn as full-colour pictures based on each skill's description (gradients, light, glow, dark outline): e.g. Fire Bolt is a fireball comet, Frost Nova an ice crystal, Crushing Blow a hammer cracking the ground with 3 stack orbs, Elemental Attunement four element orbs. They replace the one-colour duotone set from v20.10 in the Skills Tree, Skill Info, hotkey bar, drag ghost and archetype cards. Locked skills show the picture in grey. Shared gradients live in `<svg id="skdefs">`. See `UI-UX.md` §26.

## Changes in v20.15
- **Hero death animation.** New `images/hero/male/death.webp` (8 frames) and `images/hero/female/death.webp` (3 frames), 8 directions. On death the hero falls once and stays down until respawn, instead of the old tipped-over chibi. Male SW / NW rows are mirrored from SE / NE. See `UI-UX.md` §27.

## Changes in v20.14
- **Male hero poses.** New `images/hero/male/sit.webp`, `attack.webp`, `cast.webp` (one frame × 8 directions), used the same way as the female poses: sit when sitting, cast while casting, a short attack or cast flash after attacks and skills. See `UI-UX.md` §27.

## Changes in v20.13
- **Female hero poses.** New `images/hero/female/sit.webp`, `attack.webp`, `cast.webp` (one frame × 8 directions). Sitting uses the sit pose; casting shows the cast pose for the whole cast; a basic attack or skill flashes the attack pose (physical) or cast pose (magic, buffs) for about 0.3 s and turns the hero to the target. Male still uses the old fallbacks. See `UI-UX.md` §27.

## Changes in v20.12
- **Female hero sprite.** New set `images/hero/female/idle.webp` (3-frame idle, 3 fps) and `walk.webp` (3 frames), 8 directions. Settings > Graphic > **Character look** is now Male / Female / Classic (`S.look`; the old `"new"` value reads as Male). Sets load the first time they are drawn. See `UI-UX.md` §27.

## Changes in v20.11
- **Hero sprite (test, male only).** The main character is drawn from sprite sheets (`images/hero/male/idle.webp`, `walk.webp`): 8 facing directions, a 4-frame walk, idle bob; sitting and death reuse the idle frame. The player card avatar, Character doll and Status portrait use the front frame. Settings > Graphic > **Character look** switches between New and Classic (the old chibi), saved as `S.look`. The female set is on hold until its clipped frames are redrawn. See `UI-UX.md` §27.

## Changes in v20.10
- **Fix (Skills Tree on phones):** Basic Skill (and any learned skill that can still be raised) keeps its ◀ ▶ arrows on, so it can be raised after Skill Info closes; ▶ with no points left says "Not enough skill points." instead of doing nothing. See `UI-UX.md` §26.
- **Skills Tree window** replaces the Skills list. Same frame as Status and Bag (440 px wide). One tab for the current class line: **Beginner** (blue) for a Beginner; after the Archetype choice only the archetype tab (Fighter red, Ranger green, Spellcaster purple, Supporter yellow), which already holds the Beginner skills (C2 / C3 tabs later). A 5 × 5 grid laid out as in the design: column 1 = Basic Skill, First Aid, Heavy Strike; columns 2–5 = the archetype (passives row, actives row; Spellcaster puts Overload Energy on the first row). Tiles: active = colour fill, passive = white with a colour line, not learned = grey. Learning is a draft: tap a skill, plan levels with ◀ ▶, then **Learn**; **Reset** drops the draft. On a learned skill, ◀ ▶ pick the level a drag puts on the hotkey bar. Footer "Skill Points : N" (points not spent yet, drafts included), Learn, Reset. A left click on a skill opens the new **Skill Info** window (Item Info size): name and level, chips, description, every level, and a VCT / FCT / CD / Delay table (base values; it replaces the v20.9 "Cast x s (VCT a + FCT b)" line of the old list). The Hotbar setup drop-downs are removed (skills reach the bar by drag and drop). Every skill has a new duotone icon in its line colour (hotkey bar too); the element no longer colours the icon. See `UI-UX.md` §26 (and §24, §25), `SKILL-SPEC.md` §4–5, `JOBS.md` §1b.

## Changes in v20.9
- **Casting split into VCT and FCT (iRO Renewal).** Every skill can state four timing values: Variable Cast (`vct`), Fixed Cast (`fct`), Cooldown (`cd`) and Global Delay (`gd`); a missing value is 0. Real cast = `VCT × (1 − √((DEX×2+INT)/530)) × gear + FCT × gear` (replaces `× (1 − DEX/150)`). FCT, Cooldown and Global Delay are lowered by gear only (`ab.fct`, `ab.cdr`, `ab.gd`; only *Cooldown* exists so far). Every spell's old cast time is now its VCT, FCT 0 for now. The cooldown now starts when the cast ends, as `SKILL-SPEC.md` says (it used to start with the cast). The Skills window shows `Cast x s (VCT a + FCT b)`; the Status window shows the FCT and Global Delay reductions. Wiki Fire Bolt row brought up to date. See `COMBAT-FORMULAS.md` §2b, `SKILL-SPEC.md` §1, `UI-UX.md`.

## Changes in v20.8
- **Japanese (日本語) added as a third language.** The language switch now reads ไทย · EN · 日本語 in Settings (Other tab) and on the login page. The browser picks Japanese when its language starts with `ja`. Every key of the dictionary has a `jp` text (`D.jp`, 984 keys) and the login page has `I.jp`. Bilingual data (items, gear, abilities, set names, rarity, chat seed lines) gets its Japanese from the `JPX` table, keyed by the English text, read with `LP` / `LO` / `PT`. Numbers and times use `LOCALE[lang]` (`ja-JP`). Japanese text uses Noto Sans JP. The wiki (`wiki.html`) is Thai-only and is unchanged. See `UI-UX.md` §4, `REO-INSTRUCTIONS.md` (Languages, Localization).

## Changes in v20.7
- **Quests.** Main quest "A New Beginning" is now 9 chapters (3 kills each in Field 01/02/03, then return to Lumi). The Archetype Trial needs 1 Elite and **starts automatically** at Job Lv 10 + Basic Skill Lv 10; it can't be abandoned. Finishing it gives the chosen archetype's **full 10-piece class set** (Lv 10, Common, no random options), equipped at once. The "+10 Elite kills" test button is gone from Settings. Every Normal quest can be done **once per day**; every Elite Hunt pays only 1 Tokens. See `QUESTS.md`, `JOBS.md` §4.

## Changes in v20.6
- **Spellcaster skills.** Mana Flow is now Lv 1–10 (Max SP +1–12%, SP regen +10–30%, SP cost −1–12%) and Elemental Attunement Lv 1–5 (+5% weakness bonus per level, 175% at Lv 5). New buff **Overload Energy** Lv 1–5: +1–5% Overload Rate for 20–120 s to self and party within 12 × 12 tiles, cooldown 60 s, Global Delay 1 s, cast 1–2 s, SP 50 / 65 / 80 / 95 / 110, Self Cast (no target needed). New spec term: **Self Cast** vs **Target Cast** (`SKILL-SPEC.md` §1). The Skills window shows each passive's current and next level. See `SKILL-SPEC.md` §3b–3d, `ARCHETYPES.md`, `COMBAT-FORMULAS.md` §3b.

## Changes in v20.5
- **Drag and drop on the hotkey bar.** Drag a usable item from the bag or a skill from the Skills window onto any of the 10 hotkey slots. The bar is no longer locked: a slot holds a skill or a usable item (potion, Fly Wing, apple), and a slot can be moved (drop it on another slot to swap) or cleared (drop it outside the bar; the item or skill is kept). Bag gear, materials, quest and cash items, worn pieces and passive skills are refused on the bar with a notice. A bag item dropped outside any zone does nothing. Worn pieces and bag items can be picked up for future trade and sell zones. Auto-potion uses whichever slot holds Red or Blue Potion. Saves with the old layout (7 skill slots, then Fly Wing, Red Potion, Blue Potion) migrate on load. See `UI-UX.md` §25, `SKILL-SPEC.md` §5 and `REO-INSTRUCTIONS.md` §5.

## Changes in v20.4
- **Basic Skill**, the Beginner skill tree: one skill, Lv 1–10 (Lv 1 given, 1 skill point per level, 9 points at Job Lv 10). Each level unlocks one ability: sit / status (2), First Aid 50 HP · SP 10 · CD 5 s (3), Heavy Strike 200% ATK · SP 5 · CD 5 s · range 1.6 tiles, same as the basic attack (4), Pocket Dimension (5), friends (6), party (7), trade (8), guild (9), Archetype Trial (10). Kept for good after the Archetype choice. See `JOBS.md` §1b.
- New NPC **Narvis** (Gadolinium, west edge of the plaza) opens the **Pocket Dimension**, a 300-slot personal storage. See `ITEMS.md` §7, `GADOLINIUM.md`, `UI-UX.md` §24.

## Changes in v20.3
- Party rewards: a size bonus on EXP, Items and Bytes (2 people +5%, 3 +12%, 4 +21%, 5 +32%, 6 +47%, cumulative). Two leader settings: EXP sharing (own / split equally) and Item & Byte sharing (own / rotate). A party needs a level gap of at most 20; the invite is refused otherwise. The leader can rename the party (2–10 characters); the title shows as "Character (Party)". See `ECONOMY.md` §4 and `UI-UX.md` §23.

## Changes in v20.2
- Parties: create a party from the right-click menu on yourself (name it in Social → Party), invite other players from their right-click menu (leader only, max 6, warning if they already have a party), remove members, disband. Guild invite appears only with invite rights. See `UI-UX.md` §23.

## Changes in v20.1
- Right-click (phones: long-press) menu on characters: add friend, whisper, sit and rest (3× HP / SP regen), status sign in town. Trade and stalls are listed as *Soon*.
- Menu: Party and Guild merged into **Social** (Friends / Party / Guild tabs). See `UI-UX.md` §23.

## Changes in v20
- All maps are now 98 × 98 tiles (the old 49 × 49 layouts scaled 2×). Fields keep prop sizes, have 3× monsters and 2 Elites per kind; field portals sit 2 tiles from the edge. See `GADOLINIUM.md`, `FIELD-*.md`.
- Gadolinium re-laid out around a bigger plaza with a market ring; the Gadolinium Crystal is now a monument (3-tier dais, 4 pylons, the original crystal shape at 2.8×).
- Ground textures are drawn in chunks under a memory budget; only the current map and the one ahead stay loaded. Saves carry `mv` and old positions are scaled up.
- New `CLAUDE.md` at the repo root: rules for keeping `MD/` and the `MD/index.html` copy in sync.

## Changes in v19.1
- HUD: Idle button moved inside the hotbar panel (same plane as the slots), new circling-arrows idling motion, portrait monster panel centred with the hotbar, portrait announcement moved to the bottom. See `UI-UX.md` §16.

## Changes in v19.0
- Two new maps from the town gates (west and south), with warning signs, entry gates (Lv + CP), 6 aggressive monsters with ground-circle skills, Burning and Soaked debuffs, 12 new materials, 2 new music tracks, new World Map layout (6 maps), Elite hunts and per-monster hunts.
- New docs: `FIELD-GEOSYNCLINE.md`, `FIELD-RUINS.md`. Updated: `WORLD-MAP`, `GADOLINIUM`, `TOWN-ALIEN`, `ITEMS`, `QUESTS`, `AUDIO`, `COMBAT-FORMULAS`, `REO-INSTRUCTIONS`, wiki.

## Changes in the v18.3 update
- Recommended CP fixed in FIELD-01 (400 → 150), FIELD-02 (900 → 450), IDLE (formula example). FIELD-03 test table now labels 1,100 as a test value; the map recommends 900.
- FIELD-01: old v1 combat, idle and save sections replaced with pointers to COMBAT-FORMULAS, IDLE and ACCOUNTS.
- ITEMS: equipment count corrected to 2,500; the slot list now reflects 10 slots.
- REO-INSTRUCTIONS: helper NPC added; starter quest rewards say "Base EXP"; the fixed skill table replaced with a pointer to ARCHETYPES; progression section updated; roadmap status updated.
- QUESTS: main quest row now reaches the later chapters.

## Still open
- UI-UX.md and COMBAT-TEST-REPORT.md were not re-checked line by line against the code.
- ITEMS.md §3 stat table still lists the legacy Legs / Off-hand / Necklace rows (they remain as aliases).
- Token purchase, teleport price curve, pack price and Gadolith respawn are placeholders (see each file's Open questions).
