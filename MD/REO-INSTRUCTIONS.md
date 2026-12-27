# Rare Earth Online (REO) — Project Instructions

> This is the source of truth for building REO. Read it before every task. When a request conflicts with this file, follow the request and then update this file so it stays accurate.

---

## 1. Vision

REO is a **browser-based MMORPG with idle mechanics**. It plays like a classic quarter-view MMO (Ragnarok Online) with the cozy, hand-painted town feel of Tree of Savior. Every region is named after a **rare-earth element**; the magnetic, silver-violet glow of these elements is the visual and narrative thread of the world.

- **Genre:** MMORPG + idle (auto-hunt, offline rewards)
- **Platform:** Web browser first; must also work as a mobile web app / wrapped app
- **Languages:** Thai (default), English and Japanese (日本語, `jp`), switchable at any time without a reload. The browser language picks the start language (`ja` → Japanese, other non-English → Thai).
- **Starting town:** every new player begins in **Gadolinium (แกโดลิเนียม) — Town of Beginnings (เมืองแห่งการเริ่มต้น)**

---

## 2. Non-negotiable rules

1. **Camera:** always locked on the player character at the center of the screen. No free camera panning.
2. **Movement:** click/tap anywhere on the map to walk there. Use A* pathfinding (8 directions, no corner cutting) plus line-of-sight smoothing. Holding the pointer keeps re-targeting (~every 0.3 s).
3. **Spawn:** new players spawn in the plaza at the center of Gadolinium, just in front of the Gadolinium Crystal (world 54.5, 54.5; the crystal stands at the exact center, 49, 49).
4. **Projection:** 2.5D isometric quarter view. Tile = 64 × 32 px. Depth-sort everything by `x + y`.
5. **Language swap:** never hard-code user-facing text. Every string goes through `t(key)`. Switching language must instantly update HTML UI, canvas labels, chat, dialogs, open windows and toasts.
6. **Layout swap:** support **Auto / Horizontal / Vertical**. Auto picks by aspect ratio. Switching must not reload or reset game state.
7. **Art is drawn in code** (canvas) unless real sprite assets are added later. No copyrighted characters, logos or assets from Ragnarok Online, Tree of Savior or any other game.

---

## 3. Art direction

**Style:** 2.5D anime, chibi proportions, semi-realistic shading.

| Element | Direction |
|---|---|
| Characters | **v25m:** a new character starts as the painted Beginner and chooses gender, hairstyle (11 male / 10 female), hair / eye / skin colour, face, hat and name (`PIXEL-HEROES.md`, `UI-UX.md`); all five archetypes and the other players in town have painted art (v25p), including the weapons and shields of all four archetypes (v25w). **v24e, Pixel style:** every player character is the **pixel hero** (48 × 64 pixel-art job sprites rasterised at 2×, 5 jobs × 2 sexes × 8 directions; `PIXEL-HEROES.md`). The character creator offers gender, hair / eye colour and name; the hairstyle and outfit come with the job. The other players in town are pixel heroes too and show their costumes. The code-drawn hero (v20.17), the sprite sheets (v20.11) and the classic chibi look were removed. NPCs still use the chibi. Costumes (`EQUIPMENT-SLOTS.md` §7) are drawn on the pixel hero and are visible to other players; since v24m a Head costume replaces the hair and headgear and a Clothes costume replaces the outfit (both drawn into the hero frame). |
| Animation | Walk cycle (leg lift + arm swing + body bob), idle breathing bob, cape/ponytail sway |
| Facing | Main character: 8 directions from the screen-space direction of movement or target. Other characters: front or back view, mirrored left/right from screen-space velocity |
| AI-Droid | **v27c:** the player's assistant floats at the right of the head, as wide as the head; the halo colour is the player's choice, the disc keeps its colours. **v27d:** the halo turns into a drill (digging) or a tent; tents always mix several colours, never one; **v27e:** a tent is about as big as the small white dome house; **v28d:** the droid and its drill have a dark outline like the heroes; **v28r:** it digs on its own on the player's map and comes back on a map change; VIP players send AI-Agents to visited fields (1, then licenses at Model Ver. 50 and 100), but only one AI-Droid is ever shown beside the player (`AI-DROID.md`) |
| Buildings | **v25b Space Settlement:** ceramic-white and brushed-titanium modular colony architecture — Command Center HQ with radar mast & solar wings, Research Station with parabolic dish, ribbed habitat biodomes, transparent geodesic colony domes, arched hydroponic greenhouses, industrial foundry with cooling towers, gold Kapton thermal panels, pressurized airlocks, and spaceport landing pads with spacecraft landers (`TOWN-ALIEN.md`) |
| Map art styles | **v25f / v26d:** the Space Settlement look above and the normal field looks are the default (**Current**). Settings > Graphic > Map art can redraw Gadolinium as **Art Deco** or **Low-poly**, or the town **and all six fields** as **Origami** (`S.townArt`, `TA` module; see `GADOLINIUM.md` and `FIELD-*.md`). Layout, tiles, monsters, NPCs and players never change with the style. A new field needs a paper palette in `TA.ORI.FP`, or it keeps its normal look; a new field prop needs an entry in `O.fprop`. **v28j:** Origami maps ship as ready-made pictures: run `node map-bake.js` after changing a map or its art, and add a new field to its `LIST` (`LOADING.md`) |
| Nature | Layered round tree canopies (green, deep green, autumn, sakura), grass tufts, flower patches, smooth elliptical pond |
| Lighting | Sun from upper-left, shadows fall to the lower-right; lamps and crystal use additive glow |
| Ambience | Floating violet motes, soft vignette |

### Palette

| Name | Hex | Use |
|---|---|---|
| Gadolinium Violet | `#6E58E8` | Brand accent, crystal, buttons |
| Silver | `#EEF1FA` | Crystal light, player hair |
| Lantern Gold | `#E9C46A` | Highlights, NPC names, level-up |
| Plaza Stone | `#E3DCCD` | Town plaza |
| Meadow Green | `#4F8A4A` | Grass |
| Night Ink | `#141831` | Dark panels, banner |

### Type

- **Kanit** (Google Fonts) for all UI — supports Thai and Latin with one family.
- Fallbacks: `"Noto Sans Thai", "Noto Sans JP", Tahoma, system-ui, sans-serif` (Noto Sans JP is loaded from Google Fonts for Japanese text).
- No all-caps labels. Sentence case. Use typographic apostrophes (’) in English text.

---

## 4. Gadolinium — map spec

Grid: each map has its own size (`m.N`); every map (Gadolinium and all fields) is **98 × 98** (the old 49 × 49 design grid × `MAPK`).

Gadolinium is built around a round plaza (radius 11.5 around (49, 49)) with the Gadolinium Crystal monument in the middle, four main roads to the edges, a market ring, the Guild, Tool Dealer, Inn, Forge and 10 houses. Gates: east → Field 01, west → Path to the Geosyncline, south → Road to the Ruins. The full layout table with coordinates lives in `GADOLINIUM.md` §1.

Every building airlock is connected to the main walkway with a modular alloy path.

### NPCs

| ID | Name (EN / TH) | Tile | Role |
|---|---|---|---|
| `lumi` | Guide Lumi / ผู้นำทาง ลูมิ | (26, 21) | Starter quest giver |
| `bors` | Bors the Merchant / พ่อค้าบอร์ส | (31, 18) | Gives potions, shop |
| `veyra` | Captain Veyra / กัปตันเวย์รา | (19, 26) | Refines equipment, the only place (v28p, `ITEMS.md` §3) |
| `helper` | Archetype Helper Sera / ผู้แนะแนวอาร์คีไทป์ เซร่า | (28, 27) | Explains the 4 archetypes; Archetype Trial at Job Lv 10 |

NPCs turn to face the player when within 3.5 tiles. Click an NPC → walk to an adjacent tile → open dialog on arrival. **v25q:** the town NPCs are painted (`modular/npc/`, `GADOLINIUM.md` §2); a new NPC needs a transparent full-body painting there, cut with `modular/npc/slice-npc.js`. **v27h:** all monsters are painted and animated too (`modular/monsters/`, `MONSTER-ART.md`); a new monster needs a painting that looks right, cut with `modular/slice-monsters.js`.

### Starter quest chain — “A New Beginning / จุดเริ่มต้นใหม่”

| Stage | Objective | Reward |
|---|---|---|
| 0 | Talk to Guide Lumi | +40 Base EXP |
| 1 | Visit Bors at the Tool Dealer | +5 Red Potions, +60 Base EXP |
| 2 | Touch the Gadolinium Crystal | Light pillar effect, +180 Base EXP |
| 3 | Complete | — |

The current target shows a bouncing gold **!** marker. **Auto** on the Quests page auto-walks to it.

---

## 5. UI spec

### Horizontal (desktop)

```
┌──────────────┬──────────── map banner ───────────┬──────── tools ┐
│ Player card  │   Town of Beginnings / Gadolinium  │ ไทย|EN  ⟳ − + │
│ Idle panel   │   coords · channel · online        │ Minimap        │
│              │                                    │                │
│                     (game world, player centered)                 │
│ Chat (tabs)  │ Hotbar 1–3 rows + EXP bars · Idle  │ Menu 4×2       │
└──────────────┴────────────────────────────────────┴───────────────┘
```

### Vertical (mobile)

```
┌ Player card ────────┬ lang/layout/zoom ┐
│ Idle toggle         │ Minimap          │
│ Map banner          │                  │
│        (game world, player centered)   │
│ Chat ticker (tap to expand)            │
│   Hotbar 5 × 2 (+ rows) + EXP bars     │
├ Bottom nav: 8 menu icons ──────────────┤
```

- When forced **Vertical on a wide screen** → render inside a phone frame (9 : 19.5).
- When forced **Horizontal on a tall screen** → rotate the stage 90° and remap pointer input.
- Respect safe areas (`viewport-fit=cover`, `env(safe-area-inset-*)`).
- Theme-aware panels (light and dark tokens); the game world itself does not change with theme.

### Components

| Component | Contents |
|---|---|
| Player card | Chibi portrait, name, tier, job, Level, Job Lv, HP / SP bars, CP, Bytes |
| Idle panel | Auto-hunt switch, session time, defeated count, EXP/h, Gold/h, claim offline rewards |
| Map banner | Subtitle, town name, coordinates, channel, online count |
| Minimap | Whole-map iso view; dots: player (white/violet), NPC (gold), players (blue); click to walk |
| Status row | FPS, ping (ms), players online, clock: small icons with a number, the bottom row of the minimap panel (portrait: 2 × 2). See `STATUS.md` |
| Quests | Tablet page only (v28t: no quest list on the main screen); Auto walks to the goal |
| Chat | Tabs All / Party / Guild / System, input (Enter to focus), speech bubbles over heads |
| Hotbar | 32 free slots in 3 rows (keys 1–0, Q–[, A–'); the TABS key shows 1, 2 or 3 rows; Base EXP and Job EXP bars under the slots (v27g). A skill or a usable item in any slot, moved or cleared by drag and drop (`UI-UX.md` §25); conic cooldown overlay, SP cost |
| Dodge | Space or the dodge button next to Idle (left thumb in phone landscape); 2 charges (v27a, `COMBAT-FORMULAS.md` §9) |
| Menu | Character, Status, Bag, Skills, Quests, Social (Friends / Party / Guild), Shop, Settings |
| Right-click / long-press | Game menu on characters (friend, whisper, sit, status); see `UI-UX.md` §23 |
| Windows | Centered, draggable in horizontal mode, Esc to close |
| Dialog | NPC portrait, name, text, Next / Close |
| Toasts | Neutral and gold (level-up, quest complete) |

**Scrolling rule (v23j, NIIQ):** nothing in the game shows a scroll bar. Every page, list or panel that scrolls is moved by swiping: touch scrolls natively, a mouse or pen drags it (with a short glide), and the mouse wheel still works. Never add `scrollbar-width:thin` or a visible scroll bar, and never let two scrollers nest in the same direction (one scroller per page). See `UI-UX.md` §33.

### Skills (hotbar)

Skills belong to the archetype, not to a fixed list. The player chooses which skill, and which level of it, goes in each hotbar slot (`SKILL-SPEC.md` §5); usable items (potions, Fly Wing, apples) sit in the hotbar as well, dragged from the bag (skills are dragged from the Skills Tree). Gear, materials and passive skills cannot go on the bar. Skill points come from Job Lv: 1 Job Lv = 1 point (the first at Job Lv 2), spent by the player; every skill of every archetype, active or passive, starts at Lv 0 and is raised by hand (`SKILL-SPEC.md` §4). Changing class resets Job Lv, so the new class starts with no points. Full skill kits are in `ARCHETYPES.md`. Beginners raise only **Basic Skill** (Lv 1–10), which unlocks sitting, First Aid, Heavy Strike, the Pocket Dimension, friends, party, trade, guild and the Archetype Trial, and is kept for good (`JOBS.md` §1b). The old fixed table (Guard, Thunder, Gd Pulse and so on) was removed.

Points are spent in the **Skills Tree** window (`UI-UX.md` §26): one tab for the character's current class line (C0 Beginner, or the C1 archetype, whose tree also holds the Beginner skills), each line with its own colour (Beginner blue, Fighter red, Ranger green, Spellcaster purple, Supporter yellow). Active skills are colour tiles, passives white tiles with a colour line, unlearned skills grey. Levels are planned with ◀ ▶ and kept only when **Learn** is pressed. A left click on a skill opens the **Skill Info** window (Item Info size) with every level and a cast / cooldown / delay table.

---

## 6. Progression

- Base and Job EXP to next level: hand-set Lv 1–9 then `200 × 3^k + (lv % 10) × 100 × 3^(k−1)` (Base), `round10(0.6·jl³ + 6·jl² + 125·jl − 70)` (Job). Full rule and examples in `CORE-LOOP.md` §3.
- Stat points, HP/SP growth and combat numbers: `COMBAT-FORMULAS.md` and `ARCHETYPES.md`.
- Idle rules and offline rewards: `IDLE.md`.
- Job Lv caps: Beginner 10, archetype 50 (`JOBS.md`).

---

## 7. Localization

- Dictionary `D = { en: {...}, th: {...}, jp: {...} }`; lookup `t(key)` falls back to English, then the key. Every key in `D.en` must also exist in `D.th` and `D.jp`.
- Placeholders use `{x}` with `fmt(key, {x: ...})`.
- Numbers and times use `LOCALE[lang]` (`th-TH`, `en-US`, `ja-JP`).
- Chat messages store `{en, th}` (or a key `{k}`) so the log re-renders on swap; Japanese for those lines comes from `JPX` via `PT(msg)`. Player-typed text is stored raw.
- Hint text differs by input type: “Click…” on mouse, “Tap…” on touch.
- Thai tone: friendly fantasy-RPG voice; NPCs address the player as “เจ้า”.

**Adding any new text:** add the key to **both** `en` and `th` in the same change.

---

## 8. Technical architecture (current prototype)

- **Single self-contained HTML file**: HTML + CSS + JS inline, Google Fonts only. No build step.
- **Canvas 2D** for the world; HTML overlay for UI (`#ui`, `pointer-events: none` except panels).
- **Ground** pre-rendered once to an offscreen canvas at 1.25× scale; each frame draws only the visible source rect.
- **Draw order per frame:** background → ground → water glints → click marker → depth-sorted objects and characters → effects → labels (signs, names, bubbles, quest marks) → screen-space motes and vignette.
- **Culling:** skip objects outside the view plus a margin.
- **Key constants:** `TW=64, TH=32, N=49, GS=1.25`; iso helper `P(x, y, z)`.
- **Input:** pointer events; sprite hit-test before tile hit-test; wheel and +/− zoom (0.6–1.8×).
- **State:** single `S` object (level, EXP, HP, SP, gold, potions, quest stage, idle data, settings).

### Planned production direction

| Area | Target |
|---|---|
| Client | TypeScript + PixiJS (WebGL) or Phaser, sprite atlases |
| Server | Authoritative game server (WebSocket), tick-based movement validation |
| Data | Maps, NPCs, quests, items and strings in JSON |
| Packaging | PWA first, then Capacitor for app stores |

---

## 9. How to work on this project

1. Read this file first.
2. Keep the prototype a single HTML file until the move to a real engine is decided.
3. For small changes, edit the existing artifact in place instead of rewriting it.
4. Every change must keep working in **all three languages** (Thai, English, Japanese) and **both layouts**.
5. Test: click-to-walk, NPC dialog, quest chain, idle toggle, language swap mid-dialog, layout swap with a window open.
6. After adding a feature, update the relevant section of this file.

### Definition of done

- [ ] No hard-coded user-facing strings
- [ ] Works in Horizontal, Vertical, and forced/rotated modes
- [ ] Player stays centered; pathfinding avoids all blocked tiles
- [ ] No console errors
- [ ] Original art only

---

## 10. Roadmap

1. ✅ **Field maps 01–03** with monsters, Elites and the Gadolith boss
2. ◐ **Job system:** Archetype Trial done (v5.1); the 16 classes and 32 jobs are still open (`JOBS.md`)
3. ✅ **Inventory and equipment** (14 positions / 12 gear types, compare, multi-sell, refine to +20 at Captain Veyra)
4. **Party and guild** with real networking
5. ✅ **Path to the Geosyncline and Road to the Ruins** (v19): gated by Lv and CP, aggressive monsters with skills
5b. ✅ **Ashfall Ruins** (v22): past the Ruins (Lv 40+ / CP 6,000+), ranged and magic monsters, boss Magma Gatekeeper (`FIELD-ASHFALL.md`)
5c. ✅ **Ten levelling maps for Lv 1–50** (v28a): Phosphor Mire, Magnetic Highlands, Abyssal Trench and Promethium Hollow added; EXP from one formula, 15 rare earths to dig (`CORE-LOOP.md` §3, `AI-DROID.md`)
6. **Next regions** named after rare-earth elements (e.g. Neodymium, Europium, Cerium)
7. ◐ **Sound and music:** generated 8-bit audio done (v18); volume sliders still open (`AUDIO.md`)
8. ◐ **Save system:** local accounts done; server accounts still open (`ACCOUNTS.md`)
