# UI / UX

> Part of the REO docs. Rules and glossary live in `REO-INSTRUCTIONS.md`.

---

## 1. Layouts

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
├ Bottom nav: menu icons ────────────────┤
```

- **Auto** picks by aspect ratio.
- Forced **Vertical on a wide screen** → phone frame (9 : 19.5).
- Forced **Horizontal on a tall screen** → stage rotated 90°, pointer input remapped.
- Respect safe areas (`viewport-fit=cover`, `env(safe-area-inset-*)`).
- Panels are light/dark theme-aware; the game world is not.

---

## 2. HUD components

| Component | Contents |
|---|---|
| Player card | Portrait (no Lv badge since v27g), name, then one line with **tier, class/job name, Level** and **Job Lv** at the right end, HP / SP bars, CP, Bytes. Portrait layout: Level and Job Lv take a line of their own. **v27g:** the EXP bars are under the hotkey slots |
| Wallet | Bytes and Tokens with icons (see `ECONOMY.md`) |
| CP | Shown on player card or character window |
| Idle panel | Auto-hunt switch, session time, defeated count, EXP/h, materials/h, claim offline rewards |
| Map banner | Subtitle, map name, coordinates, channel, online count |
| Minimap | Whole map; dots: player (white/violet), NPC (gold), players (blue); click to walk |
| Quests | Tablet page only since v28t (§37): title, objective, progress, **Auto** button |
| Chat | Tabs All / Party / Guild / System, Enter to focus, speech bubbles. Whispers show in All in pink |
| Hotbar | 32 free slots in 3 rows (keys 1–0, Q–[, A–'), 1 to 3 rows shown with **TABS**; cooldown overlay, SP cost; drag and drop (§25). Base EXP and Job EXP bars under the slots (v27g, last section) |
| Dodge button | Space or tap (v27a, last section) |
| Menu | Character, Status, Bag, Skills, Quests, Social, Shop, Settings (+ Dungeons later). Social holds the Friends, Party and Guild tabs |
| Windows | Centered, draggable in horizontal, Esc closes |
| Dialog | NPC portrait, name, text, Next / Close. **v25r:** follows Light / Dim (§21) |
| Toasts | Neutral and gold (level-up, quest complete, job change). v24g: drawn above the tablet (z-index 65), so messages show while it is open |

### Changes required by the new design
- Split EXP into **Base EXP** and **Job EXP** bars.
- Replace “Gold” with the **three-currency wallet**.
- Show **tier and class/job** instead of the fixed “Novice” label.
- Character window: add **CP**, refine level and card slots per equipped item.
- Add a **Dungeons** entry (daily dungeons + instance bosses) to the menu.

---

## 3. Prototype hotbar (placeholder skills)

> *Historical (v3).* Superseded: Bash is now **Heavy Strike** (SP 5, cooldown 5 s, range 1.6 tiles, Basic Skill Lv 4). Current skills: `JOBS.md` §1b and `ARCHETYPES.md`.

| Key | Skill (EN / TH) | SP | Cooldown | Effect |
|---|---|---|---|---|
| 1 | Bash / ฟันกระแทก | 8 | 1.2 s | Slash arc |
| 2 | Heal / ฟื้นฟู | 12 | 3 s | +80 HP |
| 3 | Fire Bolt / ลูกไฟ | 15 | 2.5 s | Burst |
| 4 | Frost Nova / วงน้ำแข็ง | 18 | 4 s | Ring |
| 5 | Guard / ตั้งการ์ด | 6 | 5 s | Shield dome |
| 6 | Thunder / สายฟ้า | 20 | 5 s | Lightning |
| 7 | Gd Pulse / คลื่นแกโดลิเนียม | 30 | 8 s | Violet rings + pillar |
| 8 | Fly Wing / ปีกบิน | 0 | 6 s | Teleport within plaza |
| 9 | Red Potion / ยาแดง | — | 0.8 s | +120 HP |
| 0 | Blue Potion / ยาฟ้า | — | 0.8 s | +60 SP |

These will be replaced by real skills per class/job (`JOBS.md`).

---

## 4. Localization

- Every string through `t(key)`; `th`, `en` and `jp` required (v20.8: Japanese added as the third language).
- Pair data (`[en, th]` arrays and `{en, th}` objects: items, gear, abilities, set names, RARN, chat seed lines) takes its Japanese from the `JPX` table, keyed by the English text. Read it with `LP(pair)`, `LO(obj)` or `PT(msg)`, never `[lang=="th"?1:0]`.
- Swapping language instantly updates HTML UI, canvas labels, chat, dialogs, open windows.
- Hint text: “Click…” on mouse, “Tap…” on touch.
- Thai NPC voice: friendly, calls the player “เจ้า”.

---

## 5. v3 HUD changes
- Removed Thai/English and layout buttons from the HUD — they live in **Settings**.
- **Minimap panel:** header with map name and collapse button; on the map: **Return to town** (fields only; since v21 it costs the World Map teleport price to Town) and **zoom + / −** with 5 steps: Very far 0.6 · Far 0.8 · Standard 1.0 · Near 1.25 · Very near 1.55 (mouse wheel steps too; no slider).
- ~~**Quest tracker**~~ removed in v28t (§37).
- **Idle:** single prominent button; status panel expands once idle starts (see `IDLE.md`).
- Banner shows recommended CP in fields.


---

## 6. Character info page (v6, after the reference screenshot)

Big two-panel window (dark navy theme in every theme mode). On phones the panels stack.

**Left panel**
- Portrait column: the active character (highlighted, small HP bar) and **2 locked slots** reserved for future characters.
- Equipment around the character: top row **Belt, Bracelet** (empty, unlock later); left column **Weapon, Armor, Legs**; right column **Off-hand, Necklace, Ring**. A round **Style** (costume) button sits at the character's feet.
- Each item frame: border and background colour by rarity (grey common, blue uncommon, red rare, violet epic), **Lv** top-left, **refine +N** bottom-left, **3 card-slot pips** top-right (filled = card inserted).
- Quick-item row with counts (Red Potion, Blue Potion, Fly Wing, Apple), then **CP** in big gold numbers.
- Tap an item for its details (name, rarity, slot, Lv, refine, card slots, mock stat).
- The character is drawn large with idle animation on a glowing platform.

**Right panel**
- Record: monsters defeated and defeats.
- Role icon + role (Melee / Ranged / Magic / Support), then `[C1] [Lv 20] Fighter`, Job Lv `x/cap`, and the yellow **Archetype Trial / Job Change** button. At C0 with Job Lv 10 it is enabled and walks you to the Archetype Helper (warps to town first if you are in a field). At C1 it is disabled until C2 exists.
- Base EXP bar (gold, percentage and numbers) and Job EXP bar (green).
- Left column of stat tiles (STR, AGI, VIT, INT, DEX, LUK, **Total stats**) with `+` buttons and Blessing bonus in green; right column: weapon type, armor type, then a striped **Details** table (ATK, MATK, DEF, MDEF, HP, SP, ASPD, HIT, FLEE, CRIT, Perfect dodge, Cast).
- Auto-assign and Reset buttons at the bottom.

**Equipment is a mockup:** the gear shown per archetype (names, levels, refine, cards) is display only and does not change stats yet. Real equipment, refine, card and option systems come later (`CORE-LOOP.md` §4).

**Not copied from the reference:** the achievement score, the top tab icons (rewards, bag, premium) and multiple playable characters.


---

## 7. Inventory (v7, replaces "Bag")
Title "Inventory" / "ไอเท็ม" (Thai renamed from "คลังของ" in v23i). Full rules in `ITEMS.md` §5. Layout: tabs and capacity on top; a 5-column grid on the left (6 on phones); details on the right (stacked below on phones) with the buttons Use / Equip / Refine / Sell / Discard.


---

## 8. Login page (v14)
Full-screen page shown before the game. The background is an animated galaxy drawn on one canvas (`GX` in the accounts script, class `.au-gx`): nebula clouds, a slowly turning spiral galaxy at the upper right, twinkling stars drifting left, a shooting star every 5–11 s, and the ringed planet **Rare Earth** (teal seas, green lowlands, violet crystal highlands, slowly turning, lit from the galaxy) crossing the screen from bottom-left to top-right once every 70 s, then looping. The loop stops when the login screen closes; with reduced motion it draws one still frame. The Gadolinium crystal is the logo. The form card is slightly see-through (88%). Three tabs (Login, Register, Guest), a Thai / EN / 日本語 switch at the top right, a password strength bar on Register, and a small note that accounts are stored in this browser only. Works on phones (single column, 16 px inputs so iOS does not zoom, scrolls when the form is taller than the screen). Details and rules: `ACCOUNTS.md`.


---

## 9. Window system (v15, after the Character Info reference)

All menu windows share one look. It is always dark navy, whatever the page theme. **(v19.2: Character, Status, Inventory and Item Detail use the light frame, see §17. v19.6: every window uses it, in Light or Dim, see §21. The navy look is retired.)**

**Frame:** rounded navy frame with a periwinkle border; a **periwinkle title bar** (bold white title, round close button); an inner darker panel for the content; and, for the character group, a **bottom bar** of three buttons.

**Palette (muted on purpose, each colour has one job):**

| Token | Colour | Used for |
|---|---|---|
| `--nv1` / `--nv2` / `--nv3` | `#101a5c` / `#1a2780` / `#2b3a9a` | frame and body / raised / dark buttons |
| `--pv` periwinkle | `#7c88d8` | the active thing: selected tab, main button, section bars, title bar |
| `--wh` off-white | `#f2f4ff` | the idle thing: unselected tabs and neutral buttons (text in navy) |
| gold | `#e8cb78` | levels and rewards |
| mint | `#7ae6ac` | gains (stat lines, comparison up) |
| rose | `#f2909c` | losses and warnings |
| red `#a8161f` on white | | the CP number |

Rarity frames keep their colours (white, green, blue, purple, red).

**Components:** tabs are rounded pills (periwinkle = selected, off-white = not selected); section headings are fading periwinkle bars; buttons are pills with a soft bottom edge; tiles and rows are translucent periwinkle on navy.

**Character Info (the hub):**
- Name bar: `Arin [C1] [Fighter] Lv 38`, with the active portrait and two locked character slots at the left.
- Tabs **Equipment** and **Costume**.
- Equipment: 10 slots around the character (left: Top Headgear, Lower Headgear, Weapon, Garment, Ring; right: Mid Headgear, Armor, Shield, Shoes, Bracelet), the **Combat Point** box under the character, the quick-item row, and a detail strip (stats, abilities, set, Unequip, Refine) for the selected slot.
- Costume: the character on its platform, then the costumes you wear (**Remove**) and the costumes in your bag (**Wear**, v24g), or "No costumes yet" with a **Go to Shop** button (opens the Cash Shop tab). While wings are worn the character is drawn smaller (2.6 instead of 3.75) so the wings fit the card; with the crystal staff on a Spellcaster it is 2.3 so the staff head fits (v24f). Costumes are cash items: bought in the Cash Shop, kept in the bag's Cash tab, worn by double-click or the **Wear** button in Item Info (`EQUIPMENT-SLOTS.md` §7).
- **Status** (bottom bar): record, class line and the Archetype Trial button, EXP bars, the six stats with + buttons, total, weapon and armor types, the details table, and Auto-assign and Reset.
- Bottom bar: **Status, Skill, Items**. Skill opens Skills, Items opens the Inventory. The same bar appears in those two windows, with the current one highlighted.

Every earlier feature is still there; Status is where the old right-hand panel went.

**Phones:** the card takes the full width, slots shrink (58 px), and the content scrolls inside the frame. A new page starts at the top; actions on the same page keep the scroll position.


---

## 10. HUD and windows, version 17

**Top centre:** the map name shows only when you enter a map, then fades. During a fight the top centre shows the **monster panel** (position and size changed in v18.2, see §12): name, Lv, element, then a live HP bar with `435 / 600`. A white trail follows the red bar down so you see how much each hit took, and the damage number floats up. Elite and Boss get their own colours. It hides about 5 seconds after the fight. Announcements appear above it (`WORLD-MAP.md` §4).

**Idle:** one large toggle button to the right of the hotbar (not part of it). Off: "Idle". On: a spinner, "Idling…" and the running time. No panel opens. Pressing it again stops Idle and opens the **Idle Summary** (time, kills, Base/Job EXP, Bytes, equipment, every item gained). The gear button beside it opens **Idle Settings** (mock-up).

**Status row:** since v28t inside the minimap panel (§37). Before that, status islands (left of the minimap, v18.3): four separate islands in a column: FPS, ping, players online, clock. FPS and ping turn amber and red when they get worse. See §13.

**Menu (bottom right):** landscape has a collapse button; phones keep the full bottom bar.

**Windows**
- Up to three open at once: slot A (main), slot B (second), slot C (item detail). Each window has its own fixed size, so nothing bounces when the content changes. **Exception: Character** has no fixed height. Its height follows the content, so it never shows a scroll bar; the Equipment and Costume pages share one minimum height (`.chr-panel{min-height:447px}`), so the window does not jump when you switch tabs. A scroll bar appears only if the screen itself is shorter than the window.
- **Character** opens **Equipment + Status** together (side by side; stacked on phones in one scrolling column). Equipment is 20% smaller, with only your face beside the name, a **Title (soon)** row where the potions were, and no item strip: tap a worn piece to open the **Item Detail** window (Unequip, Refine).
- **Inventory**: 100 base slots, 50 per page, per type, Auto sort (type > name > stars > price), Select many, and a **+** to the Cash Shop. Item details open in their own window (scrolls if long).
- **Navigation bar** at the bottom of Character, Status, Inventory, Skills, Quests and Social, using the same words as the menu. It never shows a button to a window that is already open.
- **Live updates:** an open window redraws itself within a quarter of a second when the data it shows changes (items, quests, EXP, currencies, equipment). It never redraws while a button is pressed or a text box is focused.
- On phones windows stop above the menu bar, so the menu is always reachable.
- Esc closes the item detail first, then everything. **M** opens the World Map.

**Settings:** Graphic | Sound | Other | Account. Each setting has a short description and, for switches, an ON/OFF label. (**v20.11:** Graphic also has Character look, see §27. **v23b:** and Damage numbers, see §14a.) **v25f:** and Map art (called Town art before v26d): Current / Art Deco / Low-poly / Origami, `S.townArt`. Origami covers the town and every field; Art Deco and Low-poly change Gadolinium only. Switching rebuilds the current map behind the loading screen if its look changes.


---

## 11. Changes in version 18 (these replace parts of §10)

- **Navigation bar removed** from every window (it was repeated and used too much space). Windows are a little shorter.
- **Character opens alone** (Equipment). **Status** has its own button in the menu, right after Character. The menu is a **3 × 3** grid on desktop; phones keep one bar with 9 buttons.
- **Player card:** a bottom row with the **CP island on the left** and **Bytes on the right** (for example `CP 18,894` and `578,568 Bytes`). The full wallet moved to the **Equipment window, under the Title row**. **(v19.2: the wallet row is removed from the Character window, see §17.)**
- **Idle button:** the same size as a hotbar slot (46 px; 44 on phones), **gold** with a glint sweeping across it. It shows `IDLE` or `IDLING` and a spinning ring while on (**v19.1:** the ring is replaced by four circling arrows, and the button now sits inside the hotbar panel, see §16). The **settings gear is a small badge** on its top-right corner. Idle Summary and Idle Settings are unchanged.
- ~~**Status bar:** one row, top right~~ **Replaced in v18.3** by four status islands beside the minimap (see §13). The 30 second expand and collapse is gone.
- **Minimap:** zoom buttons have no text (tooltip only). The **World Map button** is in the **top-right corner** of the map frame (the Return to town button stays at the bottom left).
- **Announcements** appear at the top centre (v18.3: there is no status row any more, so they sit at 12 px). **v19.1:** portrait moved to the bottom, see §16.
- **Inventory:** tabs **Consumable > Equipment > Material > Quest** (no "All"; opens on Consumable). Bottom of the window, top to bottom: grid; one row with `Select many` and the page arrows `Page x/x`; last row with `Sort items` on the left and `Slots xx/100` plus `+ Expand slots` on the right. **Sort items** is one toggle: Name > Rarity (Equipment tab only) > Sell price, and each press sorts. Stars are the same small size as in the Character window and never overflow the cell. **(v19.2: tabs, page size and footer replaced, see §17.)**
- **Settings > Graphic > UI Display Mode:** System, Light, Dim. It changes the panels on the main screen (~~the windows stay navy~~ **v19.6:** and every window, see §21). Saved.


---

## 12. Changes in version 18.2

**Monster panel** (name, Lv, element, live HP; follows System / Light / Dim like the other HUD panels; Elite and Boss HP bar colours unchanged)
- Uses `--panel`, `--line`, `--shadow`, `--ink` (and Light/Dim `--mo-*` tokens for the Lv pill, element pill `data-el` colours, HP track, status chips, Elite/Boss tag, hit flash, and boss warning), so it switches cleanly with Settings → UI Display Mode and the tablet Light/Dim toggle.
- Now has its own container (`#mobC`) instead of sitting under the map banner, so it can be placed on its own.
- **Landscape:** compact. At least 300 px wide (boss 380 px), wider for a long name (**v28v**, §39), about 48 px tall, smaller text and a 16 px HP bar. Top centre at 72 px, a little below the top edge, not at the very top. **v28u:** it stays at 72 px (88 px when the stage is under 1,120 px wide) while a system announcement shows; it used to shift down 40 px. See §38.
- **Portrait:** bottom centre, directly above the hotbar (about 9 px gap; `bottom: 186px`; **v19.1:** `188px`, centred on the same line as the hotbar panel, see §16). Base width follows the screen (screen width − 140 px, max 260 px; **v28v:** a long name widens it, §39) so it never covers the Chat button or the Idle button. Hidden while an NPC dialog is open, because the dialog uses the same spot.
- Behaviour is unchanged: it shows when fighting, hides about 5 s after combat, white trail on damage, Crystal Slam warning for the boss.

**Menu (landscape):** fixed **3 × 3** at every window width. Before, the compact layout (window narrower than 1120 px) switched it to 4 columns (4 × 3). Compact buttons keep their size (42 px, icons only). Portrait is unchanged: one bottom bar with 9 buttons.


---

## 13. Changes in version 18.3 (status islands)

> Replaced in v28t: the readings are now the bottom row of the minimap panel (§37). Kept as history.

The old status bar (`FPS | PING | USER ONLINE | USER ON MAP | SERVER TIME`) is **removed**. Its readings now live in four separate **islands** beside the minimap.

**Landscape**
- A column of 4 islands, right-aligned, directly **left of the minimap**: `🎮 60 FPS`, `📡 25 ms`, `🌏 1,286 ONLINE`, `⏱ 12:25 PM` (the icons are drawn in code, not emoji). Each island is 32 px tall with a rounded 12 px corner and uses the same panel colours as the minimap, so it follows System, Light and Dim.
- Position: top 12 px, level with the top of the minimap panel, 10 px from it (`right: 272px`). Gap between islands: 8 px. While a system announcement shows, the column slides down 46 px so it never sits under the announcement (portrait: no shift).
- **USER ON MAP is removed.** There is no SERVER TIME label any more: the clock island shows only the time (device clock, locale format; Thai uses 24 hours).
- Always visible. The 30 second expand and collapse after entering a map is gone.
- Colours: FPS and ping numbers are green, amber or red (FPS ≥ 50 / ≥ 30 / lower; ping < 40 / < 120 ms / higher; `—` when unknown). The online number is green. Labels and the clock are plain text colour. Icons: FPS blue, ping violet, online sky blue, clock neutral.
- The minimap column moved back up to 12 px, and system announcements now sit at 12 px (the banner shifts 60 px down while one shows).

**Portrait**
- There is no room beside the minimap (the player card fills the left), so the same four islands sit in **one row at the very top**, right-aligned (22 px tall, 9.8 px text). Below 350 px width the `ONLINE` label is hidden so the row still fits (checked at 320 px).

**Data and rules (unchanged):** FPS is measured every 0.5 s; ping and online are simulated until a server exists (hover says so); the row is redrawn only when a value, the language or the minute changes. English labels: `FPS`, `ms`, `ONLINE`; Thai: `FPS`, `ms`, `ออนไลน์`. `netExpand()` still exists for old callers and does nothing.


---

## 14. Floating combat text (v18.4)

Damage numbers the player deals now use a bouncy cartoon style. Drawn on the game canvas in `drawFx` (`k:"dmg"` with `pop:true`); font is **Kanit** (`FONT`), weight 700.

| | Normal hit | Critical hit | Weak-point hit |
|---|---|---|---|
| Colour | white (or skill colour) | gold `#ffd84a` | cyan `#8ff0ff` |
| Size | 18 px | 30 px | 22 px |
| Outline | 4 px, `rgba(13,18,48,.92)` | 5 px, same colour | 4 px |
| Entrance | scale 0.3 → 1.25 → 1.0 (first 20 % of life) | scale 0.1 → 1.5 → 1.0 with a wobble −12° → +8° → −5° → +3° → 0° (first 32 %) | like normal, larger |
| Rise | 30 px | 36 px | 30 px |
| Life | 0.95 s | 1.15 s | 0.95 s |
| Label | none | **CRITICAL!** (EN) / **คริติคอล!** (TH), 12 px, above the number | none |

- The label comes from the localization key `fctCrit` (`D2.en` / `D2.th`) and follows the language setting instantly.
- The old "!" after a critical number is gone; the label replaces it.
- Unchanged: MISS, damage taken by the player, `+EXP` / `+Bytes` / item floats, boss warnings (they still use the old `dmg` style without `pop`).
- Changed in code: `applyHit` (adds `pop`, `crit`, longer life for crits) and `drawFx` (new branch before the old `dmg` branch).

### 14a. Damage-number font presets (v23b)
Settings > Graphic > **Damage numbers** lets the player pick a font preset and a size. Both are saved (`S.dmgFont`, `S.dmgSize`; unknown values, including the test presets comic, pixel, neon, royal and clean that were dropped before release, fall back to `classic` / `m`). Every `k:"dmg"` number (pop and old style, including the CRITICAL! label, MISS, damage taken and status words) is drawn through `dmgDraw(ctx,txt,x,y,size,colour,outline)`; the colours, sizes and animation in the table above are unchanged. `+EXP` / item floats (`k:"float"`) keep Kanit.

The buttons follow the order of `DMGF`: Combo, Origami (**v28w**), Classic. Classic stays the default.

| Preset (`DMGF` key) | Font | Look | Size scale |
|---|---|---|---|
| Combo `combo` (first button) | Lilita One | drawn one character at a time by `digDraw`: slanted (skew −0.2), each digit overlaps the one before by 4%, the first digit ×1.22, digits bob up/down; 3-stop gradient fill, then from the inside out a dark line (stroke 13% of size), a white rim (22%) and a dark edge (28%), each drawn as one pass over the whole number so no rim covers a neighbouring digit (**v25y**; before, the white rim touched the fill and hid the digits); gradient from `DPAL` by hit colour (normal pink, critical gold-orange, Overload orange, weak point blue, damage taken purple); commas dropped | 1.15 |
| Origami `origami` (**v28w**, NIIQ) | pictures (`art`) | NIIQ's folded-paper digits and CRITICAL! / OVERLOAD! words, see below | 1.15 |
| Classic `classic` (default) | Kanit 700 | dark navy outline (the v18.4 look) | 1 |

- **Combo stacking:** with a preset that has `stack`, every hit number over a monster (and MISS) gets a `row` and a height `yo` from `dmgRow(mo,lab)`: one row above the highest number still showing over that monster (wraps to the first row after 9), so quick multi-hits pile up in a column straight above the monster (no sideways scatter, rise 10 px). **v23d:** every row of a stack is drawn at the first row's spot (`x`, `y`, `h` copied from the row below) and rises with the first row's clock (`base`, `dmgRise`), so the gap stays the same even when the monster walks between hits (before, each row was placed where the monster stood at that moment and rose on its own timer, which spread the rows apart). Rows are 26 px apart; a row whose number has a word (`lab`: critical or Overload) leaves 40 px above it instead. Heights are scaled by the size setting. In this mode criticals are 24 px (not 30). The CRITICAL! / OVERLOAD! word (15 px) is centred above the number and overlaps its top edge (centre at −0.66 × number size), drawn after the number so it sits on top. The word is laid out like the digits by `digLay` / `digDraw`: split into graphemes with `Intl.Segmenter` (Thai vowels and tone marks stay on their letter), slanted, gradient by hit colour, but with only a dark rim (18%, no white, v25y), half the bob, extra spacing 8% (Latin) / 2% (Thai, Japanese) and no overlap; non-Latin words use Kanit / Noto Sans JP 700.

- **Origami (v28w):** NIIQ's sheet `modular/FONT_DAMAGE_Origami.png` is cut by `python3 modular/slice-dmgfont.py` into `images/fx/dmg-origami.webp` (about 460 KB, loaded only when the preset is chosen or shown in Settings); the script prints the size table `DMGO_ART` for `index.html`. Drawn by `oriDraw`, stacked like Combo.
  - Colours (`DMGO_ROW`): red normal, gold critical and shield, orange Overload, blue weak point, purple damage taken. Red and gold are the painting; orange (from gold), blue and purple (from red) are the same digits with the hue moved by the script. Any other skill colour shows red.
  - Digit height = 1.02 × number size, spacing 96% of the digit width, first digit ×1.18, commas dropped, a small bob. A thin dark rim (`#2a0a1c`) is made when the sheet loads, all rims under all digits. The sheet is also kept at 1/2 and 1/4 size so small numbers stay smooth. "-" is the top right shard of the 5.
  - Words: the painted CRITICAL! / OVERLOAD! of the current language, centred 0.88 × number size above the number (Combo 0.66) so the digits stay readable; such a row leaves 46 px above it (Combo 40). The Thai Overload word in the painting is **โอเวอร์โหลด!**; the other presets write `fctOver` (เกินพิกัด!).
  - Texts that are not in the painting (MISS, Immune, burn ticks with a word, item names) are drawn by `digDraw` in the Combo lettering with hard-edged paper folds (`fold`) and a dark rim. The same drawing stands in while the sheet loads or if it is missing.

- Size: Small ×0.8, Medium ×1, Large ×1.25 (on top of the preset scale).
- Lilita One comes from the same Google Fonts link as Kanit; `dmgFontLoad()` asks for it on load and on change. Thai / Japanese words in Combo use Kanit / Noto Sans JP.
- The settings page shows the three presets as buttons (3 columns) with a sample "1,234", and a preview strip (normal, critical, weak point, MISS, damage taken) drawn by `dmgPrev()` after each window render.


---

## 15. Pixel hit effects (v18.4)

Every hit the player lands on a monster now plays a small pixel-art effect, replacing the old 6-dot `burst`. Pixels are 2×2 world px (one "cell"); everything snaps to that grid. Effects are centred on the monster's body (half its height) and scale with monster size (`k = height / 36`, clamped 0.8–1.8). Code: `hitFx()` (spawns), `hfxDraw()` (draws), `k:"hfx"` entries in `fx`.

| | Normal hit | Critical hit | Weak-point hit |
|---|---|---|---|
| Palette | white → skill colour → dark (white → yellow → orange → dark red if the skill has no colour) | gold ramp `#fff → #fff2a8 → #ffd84a → #f29a1d → #a3441a` | ice ramp `#fff → #c9f6ff → #8ff0ff → #3aa5d6 → #17336b` |
| Flash | small cross, 0.09 s | solid white disc, 0.05 s (hero frame) | like normal |
| Slash | 3-line diagonal streak, 0.14 s, angled from the attack direction | – | like normal |
| Sparks | 7 pixel sparks, 1–2 cells, gravity, one bounce off the ground | 18 shards, 2–3 cells, faster, one bounce | like normal |
| Extras | – | dithered expanding ring (4×4 Bayer, 0.4 s, max 6 at once), 10 speed rays, 5 twinkling stars | – |
| Screen shake | none | ±3 px, decays over 0.3 s | none |
| Hit-stop | none | 0.06 s freeze of the whole update loop, at most once per 0.4 s | none |

**Performance / comfort**
- Low graphics (`S.gfx==="lo"`) and LITE devices: fewer sparks (4 / 10), rays (6) and stars (3).
- More than 420 live effects: new hit effects are skipped.
- `prefers-reduced-motion`: no screen shake and no hit-stop (the pixel effects still play).

**Floating text:** unchanged from §14 and still drawn on top.

**Code touched:** `applyHit` (calls `hitFx`), `drawFx` (new `hfx` branch), `update` (hit-stop and shake timers at the top), `render` (shake offset in the world transform; clicks are not affected because `ox/oy` are not modified).


### 15b. Death crumble (v21d)
When a monster dies its body shrinks and fades over 0.45 s while it breaks into shards (replacing the old death `burst`):
1. **Scatter (0–0.45…0.75 s, per shard):** small rotating rectangles in the monster's colour (`monCol`), with some white and, for Elites gold / bosses ice blue, fly outward and drift up with a slight flutter.
2. **Home in (0.55 s per shard):** each shard turns into a glowing dot with a short trail and curves (ease-in) into the player's chest. The target is read every frame, so the shards follow you while you move.
3. **Arrival:** a ring flashes at the player's feet ~0.95 s after the kill, with the `absorb` sound (`absorbbig` for Elites and bosses; see `AUDIO.md`).

Shards: normal 22, Elite 38, boss 70 (half on Low graphics). All shards live in one `fx` item (`k:"crumble"`), so the 420-effect cap is not stressed. Code: `crumbleFx` (called from `killMon`), `drawFx` `crumble` branch, `drawMon` (death shrink).
---

## 16. HUD changes in v19.1

> **v27g:** part 1 is superseded: Dodge and Idle stand beside the hotkey panel, not inside it (last section).

**1. Idle button inside the hotbar panel (landscape and portrait)**
- The hotbar and the Idle button now share **one panel** (`#botC` carries the panel background; `#hotbar` itself has no background any more). A thin divider line separates the slots from Idle.
- Landscape: one row, slots 1–0, divider, Idle. Idle is vertically centred, level with the slots.
- Portrait: the hotbar stays 5 × 2; Idle sits in a 6th column on the **bottom row, next to slot 0**. The cell above Idle is empty.
- Portrait: the whole panel is now **centred** on the screen (before: pinned 12 px from the right edge).
- The gear badge moved slightly in (`top/right: -7px`). The Claim button still appears above the panel, right-aligned.

**2. Idling motion**
- While idling, the icon is **four arrows chasing each other round a circle** (after the user's reference image), spinning once every 1.6 s. The old spinning ring and the stop square are removed.
- Colour: navy → royal blue → sky blue gradient (`#1c2a8c → #3f5fd8 → #8fb4ff`), matching the navy gear badge, on the gold button. Icon 26 px.
- The button's glow pulses between green and blue while idling.
- `prefers-reduced-motion`: the arrows turn slower (4 s) and the glow does not pulse.

**3. Monster panel, portrait**
- Centred on the screen (`left: 50%`), so it lines up with the centred hotbar panel. `bottom: 188px` (about 9 px above the panel). Base width: screen width − 140 px, max 260 px (v28v: a long name widens it, §39).
- Landscape is unchanged (top centre, 72 px).

**4. System / GM announcement, portrait**
- Moved from the top to the **lower part of the screen, above the monster panel** (`bottom: 250px`), so it no longer covers the character card, minimap and status islands.
- Full width (8 px from each side) with 16 px corners, so long text wraps to 2–3 lines instead of squeezing into a tall oval. It slides up 16 px as it appears.
- The top-centre banner no longer shifts down in portrait when an announcement shows.
- Landscape is unchanged (top centre).

**Code touched:** one CSS block at the end of the stylesheet (`v19.1 HUD`) and `renderIdle()` (new `ib-cyc` icon).

---

## 17. Light windows: Character, Status, Inventory (v19.2, after the user's reference image)

These three windows, and the **Item Detail** window that opens from them, now use a **light frame**. ~~Every other window keeps the navy look of §9.~~ **v19.6:** every window uses this frame, with a Dim version, see §21.

**Frame (all four windows)**
- Light grey body `#e6e5e2`, white 1 px edge, soft shadow, 16 px corners.
- **Blue title bar** `#0a6fc2` with a white icon and a bold 25 px title, centred: Character (person), Status (pillared building), Inventory (backpack). Item Detail has no icon.
- Close button: **white circle with a blue ×** on the right of the title bar.
- Sections are split by a **double grey line** (`.lt-hr`).
- Colour jobs: **blue** = active / information pills, **white** = idle buttons and empty cells, **grey** = info rows, **green** = gains and "Expand Slots", **red** = Reset Status and Sell.
- Code: the window gets the class `lt` when it shows `char`, `status`, `inv` or `itemdet` (`LIGHT_W` in `drawSlot`); the styles are one CSS block at the end of the stylesheet (`v19.2 light windows`).

**Character (420 px wide, height follows the content)**
- Tabs **Basic Equipment** (selected: darker grey with an inset edge) and **Costume Equipment** (white). Thai: อุปกรณ์พื้นฐาน / อุปกรณ์คอสตูม.
- Blue name bar: `Arin ✦ [archetype icon] Ranger ✦ C1 ✦ LV99 ✦ Job50`.
- 10 slots in two columns of five (78 px, white, rounded) around the character, same order as before: left **Top Headgear, Lower Headgear, Weapon, Garment, Ring**; right **Mid Headgear, Armor, Shield, Shoes, Bracelet**. An empty slot shows a **grey line icon** for its slot (crown, mask, dagger, jacket, ring / glasses, shirt, shield, shoe, beads). A worn piece shows its art on white with a rarity-coloured frame, `Lv` tag, refine and stars. Tap a slot → Item Detail (unchanged).
- **v23k (NIIQ):** 14 positions on a 4 × 5 board (70 px; 56 px on a phone): top row Head, Overhead, Aura, Face; left column Body, Mainhand, Leg; right column Arm, Offhand, Foot; bottom row Right-Wrist, Left-Wrist, Right-Finger, Left-Finger. The hero stands in the middle (columns 2–3, rows 2–4) with the CP box at its feet. Empty paired positions show R / L. Double-click (double-tap) a worn piece to take it off. See `EQUIPMENT-SLOTS.md`.
- The character stands on a soft blue platform (no navy disc). The round Style button is gone (the Costume tab does the same).
- **Combat Point box** under the character: blue header `COMBAT POINT (CP)`, big dark number on white.
- Two grey rows at the bottom: **NO TITLE** and **NO GUILD**, each with a blue **SOON** pill (tapping shows a "coming soon" toast).
- **Removed:** the face portrait in the name bar and the wallet row. Bytes is still on the player card; Tokens are in the Shop.

**Status (440 px wide)**
- **ID card:** the character's head and shoulders (drawn live) on the left; on the right blue pills for **Name**, **Level | Job** (`99 | 50`), **Archetype** (icon + name), **Class** (`No Class`), **Job** (`No Job`). At C0 the Archetype pill is grey `No Archetype`; once Job Lv 10 is reached it becomes a gold **Archetype Trial** button (same action as the old trial button).
- **Basic Status card** (white, blue header): Str, Agi, Vit (left) and Int, Dex, Luk (right). Each row: icon and name, then a grey bar with the value (`base` and a small green `+bonus` from gear and Blessing), a **1 ▶** button (+1), a **10 ▶** button (up to +10, as far as the free points allow) and the **points needed for the next +1**. At 99 the cost shows `—`.
- Card footer: red **Reset Status**, a small **Auto** toggle (auto-assign, blue when on; kept because it was already a feature), and on the right **Status Point Left** in a green pill.
- **Details table**, two striped columns:

| Left | Right |
|---|---|
| Attack | Magic Attack |
| Defence (`hard% +soft`) | Magic Defence |
| Health Point | Stamina Point (SP) |
| Attack Speed (`ASPD (x.xx sec)`) | Global Delay |
| Flee | Perfect Dodge |
| Hit | Perfect Hit |
| Critical Rate | Critical Damage (`+40%`, the crit multiplier ×1.4) |
| Overload Rate | Overload Damage (`+30%`, the Overload multiplier ×1.3) |
| Variable Casting (`−(1 − vctMul)%`: `√((DEX×2+INT)/530)` and gear) | Fixed Casting (`−%` from gear) |
| Ignore DEF | Ignore Magic DEF |

- **Placeholders:** Perfect Hit, Ignore DEF and Ignore Magic DEF have **no system yet** (nothing raises them), so they show `0%`; hovering says so. **Fixed Casting** and **Global Delay** show the gear reduction (`−x%`); no item gives it yet, so they read `0%` with the same hover note (v20.9). **Overload Rate** shows the base chance (= CRIT); each magic skill multiplies it by its own Overload rate (`COMBAT-FORMULAS.md` 3b).
- **Removed from Status:** kills / deaths record, the EXP bars (they are under the hotkey slots since v27g), weapon and armor type rows.

**Inventory (440 px wide)**
- Five tabs: **Usable · Equipments · Other · Quest · Cash** (selected tab blue). Rules in `ITEMS.md` (Inventory v19.2).
- **Blue well** with a **5 × 6 grid** of white cells (30 per page). Items show their art, count, refine and stars; the frame takes the rarity colour. **(v23j: cells are a fixed 56 × 56 px with a 2 px border, spread across the well's width (`justify-content:space-between`, so the gap grows on wider phones: about 7.5 px at 360 px, 15 px at 390 px, 25 px at 430 px); the art comes out about 43 px. Storage keeps its own 10-column grid.)**
- Footer row 1: green **Expand Slots** (opens the Cash Shop tab) and `Slots x/y` on the left; `◀ Page x/y ▶` with solid triangles on the right.
- Footer row 2: **Sort** (`Sort by Name / Rarity / Price`) on the left; the hint "Hold & select items for bulk sell." and a red **Sell** button on the right.
- **Hold an item 0.45 s** to start selecting (ticked in green, the well darkens a little); then tap to add or remove. While selecting, the hint changes to `n selected · total Bytes` with a **Cancel** button. A finger that moves more than 10 px cancels the hold, and the click that follows a hold is ignored. On phones the hint text is hidden to save room.

**Item Detail:** same content and buttons as before, on the light frame: white header card with the item art and name in its rarity colour, white stat and comparison cards, blue main button, red-tinted Discard.

**Phones:** the windows fill the width as before; Character slots 56 × 56 px (v23j, were 64 px; the doll is capped at 194 px wide so it fits rows 1–4 above the CP box); Status portrait 118 px and the six stats in one column; the Inventory hint is hidden.

**Tested:** desktop 1440 × 860 and phone 390 × 844, English and Thai, Beginner and Ranger Lv 99 with gear, hold-select + Sell (3 pieces sold for the right total), Sell with nothing selected, +1 / +10 stat buttons, item detail beside Character, and the whole game inside a sandboxed iframe (no errors).

---

## 18. Item cells in the light windows (v19.3)

Applies to the **Character** equipment slots and the **Inventory** cells (both use the same rules now).

- **Art fills the cell:** the item art is centred and stretched to the cell, with a 5% margin on the left, right and top and 13% at the bottom (room for the stars). Before, the art was a fixed 42 px (Character) or 70% (Inventory) and in Inventory it sat towards the top-left.
- **Stars (rarity) bottom-centre** in both windows: 11 px (9.5 px on phones), drawn above the art. Before, Character had them at the bottom-left. **(v23j: Inventory cells and the phone Character slots use 9 px stars so five fit a 56 px cell.)**
- `Lv` tag stays top-left, refine `+N` top-right, stack count bottom-right; all drawn above the art. **(v19.7: Lv and refine are now corner islands, see §22.)**
- **Phones:** the five Inventory tabs use 10.5 px text and less padding so "Equipments" is no longer cut to "Equipme…" (checked at 360 px width).
- Code: one small CSS block inside the `v19.2 light windows` block, marked `v19.3`. No JavaScript changed.

---

## 19. Item Info window (v19.4, replaces Item Detail; after the user's reference image)

The **Item Detail** window is renamed **Item Info** (Thai: ข้อมูลไอเท็ม) and redrawn. It opens from the Inventory (tap an item) and from the Character window (tap a worn piece).

**Size:** fixed **360 × 550 px**, never scrolls (`overflow: hidden`). On phones the width shrinks to the screen (minus 16 px) and the height stays 550 px. Tested with a Legendary +7 weapon in compare mode (the longest case): the content fits with no overflow.

**Title bar:** note-and-pencil icon + "Item Info", white close button (same light frame as §17).

**Layout**
- **Left column (72 px):** the item icon in a white rounded box. Equipment also gets a **LOCK** button under it (green; when locked it turns amber and reads **LOCKED**; tap again to unlock).
- **Right: white info card**, top to bottom:
  1. **Name**, bold, in the rarity colour (consumables blue, other items dark). Refine shows as `+N` after the name (v19.7: a small blue pill, see §22).
  2. **Tags:** equipment: stars + rarity pill (e.g. `LEGENDARY`, rarity colour) + slot pill (e.g. `WEAPON`, teal). Consumable: blue `USABLE` pill + "Double-click to use it." (phones: "Double-tap to use it."). Other items: dark pill `OTHER` / `QUEST` / `CASH`.
  3. **REQ** (equipment; Thai **เงื่อนไข**; was "Requirement" before v19.5): dark pills `LV50`, `FIGHTER`, `STR31`. A requirement you do not meet turns its pill red.
  4. Double line, then **description** (items) or the **stat table** (equipment): name on the left, value right-aligned in the middle. Abilities (Crit damage, Lifesteal, …) are in violet.
  5. Double line, then the **set**: the set name in a rarity-coloured pill on its own line, then **one line for the 3-piece bonus** `(3) …` and **one line for the 6-piece bonus** `(6) …` (v19.5; before, all on one line as `(3) … | (6) …`). A line too long for the card ends with "…" and shows in full on hover.
  6. Double line, then the **price** in a gold pill at the bottom right, e.g. `10,296 Bytes`. For stacks it is price × the chosen quantity.
- **Action row under the card:**
  - Consumables and other items: `−  1  +  MAX` and a light-pink **Sell** button.
  - Equipment in the bag: **Compare OFF** (blue) / **Compare ON** (green) on the left, **Sell** on the right.
  - A worn piece (opened from Character): **Unequip**. *(v28p: the Refine button is gone, see §35.)*

**Compare ON** (equipment in the bag): the table shows "Compared with equipped" (red, italic) and the worn piece's name (tan, italic), then for every stat either piece has: `old→new` in grey and the difference in green (gain) or red (loss), `-` when unchanged, `—` when a piece lacks that stat. (v19.6 accidentally turned the green/red into plain text colour; fixed in v19.7, see §22.) With nothing worn in that slot: "Nothing equipped in this slot" and every stat counts as new. The ON/OFF choice is kept while the game is open.

**Double-click / double-tap** (new): on an Inventory cell or on the Item Info icon. A consumable is **used**, an equipment piece is **equipped** (if the requirements fail you get the usual "cannot equip" toast). The two clicks must be within 0.38 s and within 8 px. Since v19.5 the windows no longer move when Item Info opens (§20); the safety check that counts a second click landing on something else is kept.

**Lock** (new, equipment only): a locked piece cannot be sold (Sell is greyed out, with a tooltip), cannot be picked for bulk sell (a toast says it is locked), and bulk sell skips it if it was picked before. The Inventory cell shows a small amber lock badge in the top-left corner. The lock is stored on the piece (`lock:true`) and stays with it when it is equipped or taken off.

**Removed from this window** (not in the reference): the **Use** and **Equip** buttons (now double-click), **Refine for pieces in the bag** (refine a piece after equipping it, from the Character window), **Discard** (Sell replaces it), and the requirement ✓/✗ list (now the pills).

**Code:** `invDetail()` rewritten; new `infRows()`, `invDouble()`, `invToggleLock()`, `detCmp`; click handlers `invsel` (double-click), `infdbl`, `invlock`, `detcmp`; a check at the top of `winClick` for the second click of a double-click; `lock` carried through `invEntries`, `invFind`, `detEntry`, `equipUid`; `invSell` and `invSellMulti` skip locked pieces. CSS block `v19.4 Item Info`.

**Tested** (desktop 1440 × 860): consumable, material, Legendary +7 weapon with Compare OFF and ON, locked weapon (Sell disabled, lock badge on the cell), worn piece from Character (Unequip / Refine), double-click to use a Red Potion (3 → 2) and to equip a weapon, window always 360 × 550 with no overflow, no script errors.

---

## 20. Item Info no longer pushes the windows (v19.5)

**Problem:** the open windows sit in one centred row. Opening Item Info added a window to that row, so every other window slid sideways, and the second click of a double-click landed on a different item.

**Fix (desktop and tablet landscape):** Item Info is taken out of the row (`position: absolute`) and placed **beside** the open windows, so the others stay exactly where they were (checked: Inventory left edge 500 px before and after, item cell moved 0 px).
- Placement order: **right** of the open windows (12 px gap) → if that does not fit, **left** of them → if neither fits (narrow screens, e.g. 1100 px wide), over the right edge of the screen, 8 px in.
- Vertically centred in the play area. It is placed again when the screen is resized.
- **Phones (portrait):** unchanged, Item Info still opens as a centred pop-up over the windows.
- Code: new `placeDet()`, called at the end of `renderWin()` and on `resize`.

**Also in v19.5 (see §19):** the set name has its own line, followed by one line for the (3) bonus and one for the (6) bonus; the "Requirement" label is now **REQ** (Thai **เงื่อนไข**).

**Tested:** 1440 × 860, 1920 × 1000 and 1100 × 760: the Inventory does not move when Item Info opens; double-click at normal speed equips the piece; Item Info stays 360 × 550 with no overflow; no script errors.

---

## 21. One window theme, Light and Dim (v19.6)

**Every window** now uses the frame and pieces of §17: Character, Status, Inventory, Item Info, Skills, Quests, Party, Guild, Shop, Settings, World Map, Map Info, Idle Summary, Idle Settings, Idle reward and Choose your Archetype. The old navy window look is gone.

**Follows Settings > Graphic > UI Display Mode**, like the main-screen panels:

| Mode | Windows |
|---|---|
| **Light** | light grey frame `#e6e5e2`, white cards and cells, dark text `#1d2433` |
| **Dim** | dark grey frame `#24272e`, cards and cells `#2f333c`, light text `#e9ebf1`, lines `#474d59` |
| **System** | Light or Dim from the device's own light/dark setting |

What stays the same in both: the blue title bars and accent (`#0a6fc2`, slightly brighter `#1d7fd8` in Dim), green / red / gold buttons and pills, rarity colours, item art, and the World Map picture (the same in both modes, v28m). The Inventory well is a deeper blue in Dim (`#17518d`). The setting's description now says it changes "the panels on the main screen and the menu windows" (Thai: "เปลี่ยนทั้งแผงบนหน้าจอหลักและหน้าต่างเมนู").

**Shared pieces** (same look in every window):
- **Section bars** (e.g. "Active skills", "In progress"): solid blue bar with white text; sub-sections (e.g. a map group in Quests) a darker blue.
- **Rows and setting rows**: card colour, 1 px line, 10 px corners.
- **Tabs and segmented choices** (Shop, Settings, Map Info): white (Dim: card colour) with a line; the selected one blue. Same as the Inventory tabs.
- **Buttons**: neutral = card colour with a line; main = blue; danger = light red with red text.
- **Switches**: grey when off, green when on. **Drop-down lists**: card colour with a line.
- **"Soon" notes and badges** (Idle Settings): soft yellow box with dark gold text (Dim: dark gold box with light gold text).
- **Stat tiles and item tiles** (Idle Summary, Idle reward): card colour with a line.

**How it works (code):** all window colours are CSS variables `--w-*` set on `.win.lt` (the Light values), with the Dim values under `:root[data-theme="dark"] .win.lt` and, for System on a dark device, under `@media (prefers-color-scheme: dark)`. The `lt` class is now on every window (`LIGHT_W` matches all ids). The CSS of §17–§20 was changed to use these variables instead of fixed colours, and a few colours written by JavaScript in Item Info (item name, common rarity, category and REQ pills) use them too. New CSS block: `v19.6 window theme`.

**NPC dialog and loading screen (v25r):** both follow the same setting, with the HUD variables instead of `--w-*`. Dialog (`#dlg`): panel `--panel2`, border, name tag and button `--accent`, text `--ink`. Loading screen: see `LOADING.md`.

**Not changed:** the HUD itself (player card, minimap, status islands, hotbar, 3 × 3 menu buttons) already followed System / Light / Dim and keeps its own look.

**Tested:** all 16 windows in Light and in Dim at 1440 × 860 (Idle reward only in its empty state, as there were no offline rewards to show); System mode on a device set to dark (Map Info and World Map); Idle Summary with sample data; phone 390 × 844 switching to Dim with the real Settings button (Settings, Inventory, Quests); the whole game inside a sandboxed iframe. No script errors.

---

## 22. Compare colours and refine islands (v19.7)

**1. Compare: better in green, worse in red (bug fix).** In Item Info with **Compare ON**, the difference column shows **green** when the new piece is better (`+…`) and **red** when it is worse (`−…`). The colours had stopped showing in v19.6: a general rule that set the text colour of every bold word in a window (`.win.lt .win-b b`) overrode them. That rule now sets the colour of the window body only, and bold text inherits it, so coloured text keeps its own colour again. The same fix brings back the white text in the green **Status Point Left** pill.
- Light mode: green `#1c9a52`, red `#d23a4a`. Dim mode: brighter green `#6fe0a0`, red `#ff8d9b`, so they read well on the dark card.
- The label column stays in the normal text colour and `old→new` stays grey, as in the user's mock.

**2. Refine level as a blue island** (after the user's mock), on the **Character** slots and **Inventory** cells:
- `+N` sits in a **blue island in the top-right corner** (blue gradient, white bold 13 px text, rounded bottom-left corner, small shadow), flush with the cell edge.
- `Lv N` (Character slots) is the matching **dark island in the top-left corner**.
- Phones: 11 px (Lv 9.5 px). **v23j:** on the 56 px phone Character slots the islands are smaller so they no longer overlap: Lv 8 px (padding 2 / 3 px), `+N` 9 px (padding 2 / 3–4 px), 8 px corner radius; even `Lv 100` with `+15` leaves about 5 px between them. Inventory cells keep the 11 px `+N`.
- **Item Info:** the `+N` after the item name is a small blue pill too.
- Same in Light and Dim.

**Code:** CSS only. The body text rule in the `v19.6 window theme` block, the compare diff colours (now `var(--w-good)` / `var(--w-bad)`), and a `v19.7` CSS block for the islands and the name pill.

**Tested** (Light and Dim, 1440 × 860): computed colours of the compare differences (green for gains, red for losses, in both modes); refine islands on Inventory cells (+2 to +10) and on worn pieces in Character (+10, +3); Status Point Left pill text white again; Skills, Quests, Shop, Settings, Idle Settings and Choose your Archetype checked unchanged; no script errors.

## 23. Right-click menu, Social window, sitting and whispers (v20.1)

The browser menu ("Save image as…") never opens on the game. Right-click (phones: long-press about 0.55 s) on a character or the AI-Droid opens the game menu; right-click anywhere else does nothing. The menu closes on any other click, Escape, the mouse wheel or a map change.

| Target | Menu items |
|---|---|
| Another player | Add friend (Remove friend if already a friend) · Whisper · Invite to party (only for a party leader; hidden for your own members) · Invite to guild (only with invite rights: guild master or officer; hidden without a guild) · Trade (*Soon*, disabled) |
| Yourself | Sit and rest / Stand up · Set status / Clear status · Create a party (only when you have no party) · Open a stall (*Soon*, disabled) |
| NPC | Talk (desktop right-click only; on phones a tap already talks) |
| AI-Droid, its drill or its tent (v27d) | Dig / Stop digging · Setup a tent · with a tent up: Go in and rest / Leave, Change design and colours, Decorate (*Soon*), Pack up. While it works, your own menu has Call the AI-Droid back |

**Sit and rest.** HP and SP recover 3× faster (`SIT_REGEN`). You can sit anywhere except within 3 tiles of an NPC (`SIT_NPC_GAP`), while Idle is on, or while casting. You stand up by yourself when a monster hits you, when you walk, attack, cast, use quest auto-walk, start Idle, die or change map. The chibi sits cross-legged.

**Status.** Only while sitting and only in town. A bar asks for up to 20 letters (`STATUS_MAX`; a Thai consonant with its vowel and tone marks counts as one letter). The status shows above your head in a mint plate shaped like the NPC plate. Standing up or leaving town clears it.

**Friends.** Social → Friends lists up to 50 friends (`FRIEND_MAX`, saved in `S.friends`) with online state, Whisper and Remove (click twice to confirm). Until the server exists, the other player accepts a request after 1–3 s.

**Whisper.** A small draggable 1:1 window (`#wsp`). Messages also go to the chat log (All tab, pink `[Whisper]`). Until the server exists, the other player answers with a short canned reply.

### Party and guild (v20.2, party rewards v20.3)

**Party** (`S.party = {name, lead, members:[{name, lv}], share:{exp, items}, rr}`, saved). Right-click yourself → *Create a party* opens Social → Party, where you type a name (2–10 characters; empty uses "Party" / "ปาร์ตี้", `PT_NAME_MAX` = 10) and press Create or Enter. The window shows the title as "{character} ({party name})". The leader can rename the party (*Rename* → input → Save or Enter, same 2–10 rule). A party holds up to 6 people including you (`PARTY_MAX`). The leader can invite: if the other player is already in a party, or the party is full, or the invite would make the level gap above `PT_LV_GAP` (20), the toast says so; otherwise the player joins after 1–3 s (simulated). The Party tab lists the leader (crown) and members with *Remove* (click twice), and *Disband* / *Leave* (click twice). Under the members, two segmented controls set the sharing: **EXP sharing** (Off · own EXP / Split equally) and **Item & Byte sharing** (Off · top damage gets it / On · rotate); members see them read-only. Party members' name tags use the party colour, and joins and leaves are posted in the Party chat tab. Rules and numbers: `ECONOMY.md` §4.

**Guild** (`S.guild = {name, rank: "master" | "officer" | "member", members, canInvite?}`, saved). Guild creation is not built yet, so a new character has no guild and the invite item never shows. *Invite to guild* appears only for a guild master or officer (or `canInvite`). Players already in a guild get a warning toast. The Guild tab shows "No guild yet · Soon" when you have none; the Character window shows the guild name instead of "NO GUILD".

**Basic Skill locks (v20.4).** Menu items whose Basic Skill level is not reached are disabled with a "Requires Basic Skill Lv N" hint: Sit (Lv 2), Set status (Lv 2), Add friend (Lv 6), Create a party (Lv 7), Trade / Open a stall (Lv 8). In Social, a locked Friends / Party / Guild tab shows one locked row with its requirement (`JOBS.md` §1b).

Simulated players: about a quarter already have a party and a third already have a guild (`hasParty` / `hasGuild`).

## 24. Basic Skill and Pocket Dimension windows (v20.4)

**Skills window.** *Replaced in v20.10 by the Skills Tree (§26).* The Basic Skill levels and what each teaches now show in the Basic Skill tile and its detail box.

**Pocket Dimension window** (`storage`, 640 × 380, icon: cube). Hint line, two tabs (Bag · Dimension), a 10 × 3 grid in the light-window cell style, then both capacities ("Bag slots 12/100 · Dimension slots 4/300") and the page arrows. Click a cell to move it to the other side. Rules: `ITEMS.md` §7.

## 25. Drag and drop on the hotkey bar (v20.5)

**Drag sources.** Mouse: the drag starts once the pointer has moved 6 px. Touch: a bag cell or a worn piece starts when the finger moves; a Skills Tree tile starts after a 230 ms hold, so the window still scrolls.
- **Bag cells** (every tab: Usable, Gear, Other, Quest, Cash): every item can be picked up. Pocket Dimension (storage) cells cannot.
- **Skills Tree (§26):** every tile except Basic Skill, active or passive. The level arrows and the drop-downs are not drag handles.
- **Character window:** a worn piece can be picked up.
- **Hotkey slots:** a filled slot can be dragged.

**Drop zones.** A drop zone is an element with `data-drop`. Today the hotkey bar is the only one (every slot on screen; press TABS to show more rows). A future trade or sell window adds its own entry to `DROP_ZONES`.

**What the hotkey bar accepts**

| Dragged | Result |
|---|---|
| Usable item from the bag | Goes on the slot. The bag count does not change. |
| Active skill of this archetype (or a Basic Skill active) | Goes on the slot at the level picked with the tile’s ◀ ▶ arrows (v20.10); with no pick, at the highest learned level. |
| Another hotkey slot | Moves there. If the target has something, the two swap. |
| Gear, materials, quest or cash items, worn pieces | Refused. Notice: "This item can't be placed here." (ไอเท็มนี้ไม่สามารถวางที่นี่ได้) |
| Passive skill | Refused. Notice: "Passive skills can't go on the hotkey bar." (สกิลแบบ Passive ใส่บนแถบ hotkey ไม่ได้) |

While a drag is over the bar, the slot under the pointer shows a **gold** ring when it accepts the drag and a **red** ring when it refuses it.

**Dropped outside any zone**
- From the bag, the Skills window or a worn slot: **nothing happens.** The item or skill is not discarded, moved or changed.
- From a hotkey slot: **only that slot is cleared.** The item or skill stays in the bag or in the Skills window.
- **v27g:** a drop on the hotkey panel but not on a slot (a gap, TABS, the EXP bars) changes nothing.

**Clicks.** A plain click or tap works as before (use the slot, open the bag cell). The click that ends a real drag does nothing.

**Free slots.** A slot is not tied to one skill or item. The same item can sit on more than one slot. On a class change, skills that the new archetype does not have are removed from the bar, the empty skill slots are filled with the new skills (the four archetype skills first, then First Aid and Heavy Strike), and items stay where they are.

**Hotkey setup.** Removed in v20.10: slots are filled only by drag and drop. The level comes from the Skills Tree arrows (§26).

## 26. Skills Tree window (v20.10)

Replaces the old Skills list (§24). Window `skill`, title **Skills Tree / ผังสกิล / スキルツリー** with a sparkle icon, **440 px wide, height fits the content** (the same frame as Status and Bag).

**One tab: the character's current class line.** A Beginner sees only the C0 **Beginner** tab. After the Archetype choice the Beginner tab is gone and only the C1 archetype tab shows, because the archetype tree already holds the Beginner skills in column 1. C2 and C3 get their tabs when those classes exist. Each line has one colour (`ARC_COL` / `SKG` in the code), used for its tab, tiles, level pills and the skill icons everywhere (hotkey bar, drag ghost):

| Line | Colour |
|---|---|
| C0 Beginner | blue `#0a6fc2` |
| Fighter | red `#d23b34` |
| Ranger | green `#2e9447` |
| Spellcaster | purple `#7440c8` |
| Supporter | yellow `#d69a0c` |

**Grid.** 5 columns × 4 rows = 20 tiles (v24a, was 5 × 5; more rows only if a line ever needs them). In the tablet the frame, the points and the Learn / Reset buttons fit the page without swiping (tiles 52 px, 4 px between rows); empty cells are dashed. **Column 1** holds the Beginner skills top to bottom: Basic Skill, First Aid, Heavy Strike. **Columns 2–5** hold the archetype, one row at a time (`skGrid`, `SKT_ROWS`): by default the passives on row 1 and the actives on row 2 (a row longer than 4 wraps). Spellcaster: row 1 Mana Flow, Elemental Attunement, Overload Energy; row 2 Fire Bolt, Freezer, Lightning Spear, Petrifaction (v20.18). Fighter (v22g): row 1 Weapons Mastery, Shield Mastery; row 2 Timber!!, Gaslighting, Logging (the old Fighter skills were removed; v22h Logging replaced Forbear). The Beginner tab has only column 1. Each cell: name on top (cut with … when long), the 56 px tile, then a pill under it.

| Tile | Look |
|---|---|
| Active, learned | archetype-colour fill, white line, white icon |
| Passive (and Basic Skill), learned | white fill, archetype-colour line and icon; outlined pill |
| Not learned | grey (active: grey fill; passive: pale grey) and a grey name |
| Selected | gold ring |
| Draft (planned, not yet learned) | in colour again, with a gold **+N** badge (levels planned) |

The pill shows the learned level. These tiles always show **◀ level ▶** instead: a learned active with levels (every Spellcaster active), and a learned skill that can still be raised (Basic Skill as a Beginner, a passive below its max). Any tile also shows them while it is selected or has a draft. (They must not depend on the selection alone: on a phone, closing Skill Info clears it.) ▶ is greyed only at the max level; with no points left it stays tappable and says "Not enough skill points." First Aid and Heavy Strike before they unlock show "Basic Lv 3" / "Basic Lv 4".

**Learning (draft, then Learn).** Tap a grey skill: it turns to colour as a **Lv 1 draft** and the pill becomes **◀ level ▶**. ▶ plans one more level (1 skill point each), ◀ takes one back (◀ at Lv 1 of a skill that is not learned drops the draft). Several skills can be planned at once. Nothing is spent until **Learn**; **Reset** drops every draft. Both are disabled when there is no draft. ▶ stops at the max level and when the drafts already use every point left ("Not enough skill points."). Basic Skill is planned the same way, but only as a Beginner; First Aid and Heavy Strike have no draft (they come from Basic Skill Lv 3 / 4; tapping them says so). Learning Basic Skill levels shows what each new level teaches and can start the Archetype Trial (`JOBS.md` §1b).

**Level for the hotkey bar.** On a learned skill with levels (every Spellcaster active), ◀ ▶ below the learned level pick the level a drag puts on the hotkey bar (`data-dnd="s:id:lv"`; the slot keeps that level, `SKILL-SPEC.md` §5). Example: Fire Bolt learned at Lv 5, ◀ ◀ shows 3, drag → the slot casts Lv 3.

**Skill Info window** (`skinfo`, title Skill Info / ข้อมูลสกิล / スキル情報, note icon). A left click on a tile opens it in the Item Info slot, with the Item Info size and placement (beside the tree; on a phone it floats in the middle over a dimmed screen). Escape or × closes it; switching tabs (when a line has more than one) closes it too. Content, in a white card:
- the 76 px tile and "**Name Lv.learned/max**" in the line colour; chips: archetype, then Passive, or the targeting (**Self Cast** / **Target Cast**) and the kind (Physical, Magic · element, Heal, Buff, Zone, Movement);
- the description;
- **Level 1 … Level max**: what each level gives (Fire Bolt: fireballs, total % MATK, SP; Freezer / Petrifaction: % MATK, status chance, SP; Lightning Spear: spears, % MATK each, SP; Overload Energy: Overload Rate, duration, SP; Mana Flow / Elemental Attunement: the passive effect; Basic Skill: what the level teaches; a one-level active: SP and range). The learned level is bold, higher levels are faded. One-level passives have no level list;
- **In details** (actives only; v23d: Basic Skill and passives have no skill data, so no table is built for them): a table Lv | VCT (Variable Cast, before DEX/INT and gear) | FCT (Fixed Cast) | CD | Delay (Global Delay) | Gap, base values from the skill data (`vct`, `fct`, `cd`, `gd`, `gap`, `COMBAT-FORMULAS.md` §2b), the learned row tinted. v23c: only the columns the skill uses are shown (CD always; Gap only for levels with more than one hit; a 0 or single-hit value shows as –), so Spellcaster skills show just CD and Gap. No line under the header row. This replaces the old Skills list line "Cast x s (VCT a + FCT b)" from v20.9.
SP shown is the real cost (after Mana Flow).

**Footer.** "Skill Points : N" = the points **not spent yet**; while there is a draft it already counts the draft (it drops as levels are planned) and the box gets a gold ring. Then **Learn** (blue) and **Reset** (grey). The footer never grows wider than the window (no horizontal scroll). The old Hotbar setup drop-downs are gone (§25).

**Skill icons (v20.16, first set v20.10).** Every skill has its own full-colour illustration (`SKI`, 64 × 64 grid): gradients, light and shade, glow and sparkles, with a dark `#1b2030` outline so it reads on the colour tile of an active and on the white tile of a passive. The gradients (ids `k*`: steel, gold, wood, leaf, fire, ice, lightning, mana, stone, arcane, cloth, glows, element orbs) are defined once in a hidden `<svg id="skdefs">` at the top of `<body>`; `skSvg(id)` wraps a glyph in `<svg class="ski" viewBox="0 0 64 64">` and `svg.ski` forces the outline (so older `.dot svg` / `.dnd-ghost .ic svg` rules do not turn it white). The icon keeps its own colours; the archetype colour stays on the tile, hotkey slot and drag ghost behind it. A skill not learned yet greys the whole picture (`.sk-tile.off svg`: grayscale, faded). Sizes: tile 46 px, Skill Info 64 px, hotkey slot 32 px (28 px compact), drag ghost 32 px, arch card 28 px.

| Line | Skill | Icon |
|---|---|---|
| Beginner | Basic Skill | sprout with two leaves in soil, gold sparkle |
| | First Aid | adhesive bandage with a red cross, green plus |
| | Heavy Strike | sword driven into the ground on a gold impact burst |
| Fighter | Power Strike | upright sword on a red-gold power burst |
| | Whirlwind Cleave | axe with a sweeping slash arc |
| | Crushing Blow | warhammer cracking the ground, 3 fire orbs (stacks) |
| | War Cry | gold war horn with red sound waves |
| | Weapons Mastery (passive, v22e) | a sword and a dagger crossed in front of a gold burst and dashed ring, blades glowing, gold up chevron |
| | Shield Mastery (passive, v22e) | red kite shield with a gold rim and steel cross on a blue guard aura, sword lowered behind it, hourglass badge (slower swing) |
| | Timber!! (v22e) | giant log smashing down onto cracked ground: gold impact burst, dashed 3 × 3 shockwave rings, stun stars |
| | Gaslighting (v22e) | hypnotic eye with a spiral iris over a purple 3 × 3 tile grid, lure threads, cracked shield (DEF down) and red up arrow (ATK up) |
| | Logging (v22h) | a bundle of seven logs tied with two glowing green ropes, flying (speed lines, dotted green path) onto a green 5 × 5 tile grid with a gold impact |
| | Forbear (v22e, removed v22h) | stern bear face inside a gold barrier with 7 orbs round it (7 hits), blades glancing off, mana rune (MDEF) |
| | Iron Body (passive) | steel shield, red band, gold heart |
| Ranger | Double Strafe (removed v22b, icon kept) | two arrows with light trails |
| | Arrow Shower (removed v22b, icon kept) | arrows raining on a red target ring |
| | Piercing Shot (removed v22b, icon kept) | arrow through a cracked stone shield |
| | Evasive Leap (removed v22b, icon kept) | white-green wing with dash lines |
| | Eagle Eye (passive) (removed v22b, icon kept) | golden eagle eye under a brow |
| | Steady Aim (passive) (removed v22b, icon kept) | scope lens with a red reticle |
| | No Arrow (passive, v21f) | glowing Byte arrow rising out of an empty quiver inside a gold alchemy circle, "B 8" tile |
| | Ranger Mastery (passive, v21f) | recurve bow with a nocked arrow, laurel branch, green up chevrons and a gold star |
| | Focusing (v21f) | green hunter's eye with a red reticle over a starry space disc, focus rings and converging lines |
| | Aim Strike (v21f) | fully drawn bow; the arrow bursts into three arrows that hit a dashed 3 × 3 splash square |
| | Aiming Shower (v21f) | heavy arrow striking a target that is pushed back: speed lines, dust and gold » chevrons |
| Spellcaster | Fire Bolt | three fireball comets falling onto one glowing spot (v20.18) |
| | Freezer | a monster locked in a block of ice, ice shards around (v20.18) |
| | Lightning Spear | three lightning spears plunging into a dashed square on the ground (v20.18) |
| | Petrifaction | ammonite fossil in stone on a cracked slab (v20.18) |
| | Overload Energy | arcane orb with a star, orbit rings, green up arrow |
| | Mana Flow (passive) | blue mana drop with a flowing stream |
| | Elemental Attunement (passive) | four element orbs (fire, water, wind, earth) round a gem |
| Supporter (v22i) | Edict of Collapse (passive) | holy mace with a violet core slamming cracked ground, gold shock rays, arcane arcs |
| | Edict of Radiance (passive) | edict scroll with a radiant orb rising from it and a holy ray shooting out |
| | Heal | green-gold cross in a column of light over a turning seal, a small heart |
| | Teleport | atom (cyan nucleus, three orbits) breaking into pixels over a portal ring |
| | Cloud Flare | **NIIQ's own animated SVG** (`cloud-flare.svg`, 256 × 256 with its gold frame and blue gems, drawn into the 64 × 64 tile): storm clouds lit gold from below, a holy orb and beam striking a horned red-eyed shadow beast on a turning gold sigil; rain, god rays, cloud lightning, motes and rings move (SMIL). Its gradients and filters sit in `#skdefs` with `cf_` ids |
| | Accelerator | cyan chevrons racing over a speed gauge at full, a small wing |
| | Star Bless | spiral galaxy on a night disc, constellation, a gold star in front |

**Supporter effects (v22i, canvas, `supFx`):** Heal — a column of holy light, a turning green-gold seal, a helix of crosses and petals, a halo lifting away (party members in 7 × 7 get a smaller one). Teleport — three electron orbits wind up, a slit of light, the body breaks into atoms; at the new spot they pull back in with a ring. Cloud Flare — during the cast the 5 × 5 square draws its own dashed edge, a gold magic circle turns, light rises and the storm cloud gathers in a spiral; on release it hangs over the square with rain and gold rims while each beam drops (glow, 8-ray starburst, double shockwave, star sparks, a little screen shake). Accelerator — cyan rings with chevrons race up the body, wind spirals, speed lines burst out; while it lasts wind curls at the feet and streaks trail behind when walking. Star Bless — a violet galaxy turns over the head and sinks into the body, falling stars, a constellation round the hero; while it lasts three stars circle the head. Radiance (basic) — a mote of holy light with a sparkle trail, cross flare on hit. Collapse (basic) — a gold shaft slams the target, glowing cracks, shockwave and shards.

They are drawn in code (no image files); any entry of `SKI` can be redrawn without touching the rest.

## 27. Hero sprite for the main character (v20.11, female set v20.12, female poses v20.13, male poses v20.14, death v20.15, test)
**Removed in v24e:** the sprite sheets, the casting circles drawn for them and the Classic look are gone; the player is always the pixel hero (`PIXEL-HEROES.md`). Kept below as history.

The player is drawn from sprite sheets instead of the canvas chibi. Two sets: **male** and **female**.

- **Files:** `images/hero/male/idle.webp` (1 frame per direction) and `walk.webp` (4 frames per direction), about 460 KB together; `images/hero/female/idle.webp` (3 frames, 3 fps) and `walk.webp` (3 frames), about 620 KB together. They are made from the 256 px PNG sheets and saved as WebP to cut the size. A set loads the first time it is drawn (`heroLoad`). The female `run` sheet is not used (the game has one walking speed). Five female idle frames (NE ×2, N ×1, NW ×2) still have a hair tip or headphone slightly cut at the frame edge; it is barely visible in game. Rows are 8 directions in the order S, SE, E, NE, N, NW, W, SW; columns are frames. Each frame is 256 × 256 with the feet at (128, 236).
- **Size:** drawn at 0.34 of the sheet (`HERO.male.sc`), so the hero is about as tall as the old chibi (~71 px at zoom 1).
- **Facing:** 8 directions, taken from the on-screen direction of movement or of the target (`face8`, stored as `c.f8`). It falls back to the old 4-way `dir` / `back` when there is no `f8` yet.
- **Female poses (v20.13):** `sit.webp`, `attack.webp`, `cast.webp`, one frame per direction, same layout (8 rows, 256 px, feet at (128, 236)). Cut from five 4 × 2 pose sheets (back row N, NE, E, SE / front row S, SW, W, NW; the sit sheet runs S, SE, E, NE / N, NW, W, SW). Background noise under alpha 9 removed; pieces were split by connected parts, so the knife and the magic circles stay with their own figure. Scale 0.502 (the standing sheet's height matched to the old idle, 209 px); the sit sheet is drawn 0.8 of that so its head matches the standing head. The standing and run sheets were cut too but are not used (the 3-frame idle and the walk stay).
- **Male poses (v20.14):** `images/hero/male/sit.webp`, `attack.webp`, `cast.webp`, same layout. All five male pose sheets (stand, run, sit, attack, cast) use the N, NE, E, SE / S, SW, W, NW grid, the sit sheet included. Scale 0.510 (standing sheet matched to the old male idle, 209 px); the sit sheet is drawn 0.9 of that. Stand and run cut but not used.
- **Death (v20.15):** `death.webp` for both sets, in a 320 px frame (lying bodies are wide) with the feet at (160, 296); an anim can set its own `fw` / `ax` / `ay`. Male: 8 frames at 10 fps, stored at 3/4 size (240 px frames, `res: .75`, drawn back at full size) because the source was drawn small and scaled up about 2×; the source has 6 directions (N, NE, E, SE, S, W), so SW and NW are the SE and NE rows mirrored. Female: 3 frames at 5 fps; the source sheet's direction labels were wrong (its "N" column faces the camera), so columns were matched by what they show (S, SE, E, NE, N, NW, W, SW). The fall starts at `player.dieAt` (set in `die()`), plays once and holds the last frame until respawn. With a death sheet loaded the old tipped-over rotation is skipped (`heroDeath()`).
- **Pose order (`drawHero`):** dead → death; casting (`player.casting`) → cast; walking → walk; a short pose flash `player.pose` for `player.poseT` s → attack or cast; sitting → sit; else idle. Basic attack sets the flash for 0.32 s (`attack` for physical, `cast` for magic; v23d: a Beginner melee swing is 0.22 s, with `player.poseD` holding the clip length and a 0.16 s / 10 px lunge, `lungeD` / `lungeL`); a finished skill sets it for 0.36 s (`attack` for physical skills, `cast` for the rest) and turns the hero toward the target. A set without a pose sheet falls back to idle, and sitting without a sit sheet uses the pressed-down idle frame.
- **Casting circles (v20.18):** while `player.casting`, a magic circle turns under the feet (`castFeetFx`, radius 46 px at zoom 1: soft glow, dashed outer ring with rune ticks, gold ring with a turning hexagram) and a bigger circle glows at the hands (`castHandFx`, radius 19 px: glow, dashed ring, tick ring, turning pentagram, sparks), placed toward the facing direction and drawn behind the body when the hero faces away. The small ring baked into `cast.webp` stays under it. The code-drawn (SVG-style) hero made in the character creator (`drawHero8`, the default look) got the same: feet circle radius 70 → 112, hand circle 22 → 42 (hero units), and the hand circle is never squashed below 45% width when seen from the side. Fire Bolt's ring of fire at the feet (`fireRune`) is about 1.45 × bigger.
- **Animation:** walking steps through the walk frames with the walk phase (one cycle = 2π; male 4 frames, about 7 fps; female 3 frames). Standing plays the idle frames at their fps (female); a one-frame idle (male) gets a small breathing bob instead. **Sitting** reuses the idle frame pressed down a little (no sit art yet). **Dead** keeps the old tipped-over rotation.
- **Portraits:** the player card avatar (first idle frame, still), the Character window doll and the Status portrait use the front (S) direction of the chosen set.
- **Fallback:** while the sheets load, or if they fail, the old chibi is drawn. Other players and NPCs still use the chibi.
- **Settings > Graphic > Character look:** My character (default since v20.17, see §28), Male, Female or Classic (the old chibi). Saved as `S.look` (`"custom"`, `"male"`, `"female"`, `"classic"`; a v20.11 save with `"new"` reads as Male). The sprite sets stay for testing.
- Missing art for later: true SW and NW death rows for the male set.


**Timber!! (v22e; v27a: no cast, so the wind-up, `timberCharge` and the cast bar below are gone; the log still drops the same way).** A physical skill with a cast time (`physCast`) never shows the casting circles: the code-drawn hero holds the sword-attack pose and raises the weapon over the cast (sprite sets play their attack animation). `timberCharge` draws embers rushing to the raised weapon, a gold body aura with rising flames, hopping pebbles and a heat shimmer, and a cyan **hologram log** (scan lines, gold grain, glitch slices while it forms) high over the target. On release `fx` "tlog" drops the log in 0.15 s with speed lines; the damage lands at impact (`timber()`, 150 ms later), with a flash over the 3 × 3 square, a double shockwave ring, cyan / gold light shards, `fx` "crack" (ground cracks and dust) and a 0.2 s screen shake (off with reduced motion). The cast bar stays.
## 28. Code-drawn hero and character creator (v20.17)
**v24e:** the code-drawn hero (`drawHero8`, `drawHeroApp`) and its preview sheet `hero-poses.html` are removed. The character creator (below) stays and previews the pixel hero. **Settings > Graphic > Character look** now offers My character, Male and Female (pixel hero in the creator's colours, or the job's own colours with that sex); a save holding `"classic"` loads as `"custom"`, `"new"` as `"male"`.

The player's own character is now drawn in code (`drawHero8`), with the look chosen in a character creator. It is the default look (`S.look="custom"`); the sprite sets of §27 and the classic chibi stay in Settings.

### Character creator (`#cc`, `openCreator`, updated v25b)
- **When:** right after login / register / guest, whenever the save has no appearance (`S.app` is empty). This covers new characters and older saves (once). Also from **Settings > Graphic > Appearance > Edit**, and when Character look is switched to My character without an appearance.
- **Look (v25b Tablet interface):** full-screen cosmic backdrop (`AUTH.galaxy` → `GX`) hosting a centred **zero-scroll Tablet frame** (`.cc-tab`, matching `#tabDev` bezel, speaker bar, home bar, and `uiDim()` light/dim panels). Header holds the Rare Earth gem, title/subtitle, and a **top-right language switcher** (`ไทย` / `EN` / `日本語`, plus `×` close button in Edit mode). Every tab fits cleanly with zero horizontal or vertical scroll on desktop, mobile landscape (`max-height: 540px`), and mobile portrait (`max-width: 780px`).
- **Left preview card (`.cc-card`):** live animated 2.5D SD/Chibi preview (or Pixel hero in Pixel mode) on a turning magic-circle pedestal, name plate above, **‹ ›** turn buttons, **♂ / ♀** Gender toggle, **Stand / Walk** tabs, and summary tags. Face gear is hidden (`slots.face = "none"`) so expressions are always unobstructed.
- **Right customisation page (`.cc-main`):** 5 category tabs (`Hair`, `Face`, `Skin`, `Outfit`, `Hat`) plus a pinned footer with **Character name** input, random dice (`⚄`), live validation/counter (`2–12`), **Randomise all**, and **Start adventure** (or **Cancel** + **Save** in Edit mode):
  - **Hair (5 + 5):** 5 Male hairstyles (`m_crew`, `m_undercut`, `m_messy`, `m_kr_part`, `m_dreads`) and 5 Female hairstyles (`f_bob_school`, `f_shoulder_bangs`, `f_home_bun`, `f_long`, `f_dreads_long`) rendered as live canvas thumbnails (`MODRIG.drawHairPreview`) in a single 5-column row that recolour immediately when any of the **10 hair colours** is clicked. Back hair renders behind the torso and clothes so long hairstyles never cover the chest.
  - **Face (10) & Eye colour (10):** 10 facial expressions (`normal`, `smile`, `frown`, `angry`, `love`, `sleepy`, `confused`, `crazy`, `gaunt`, `eyeroll`) rendered as live canvas thumbnails (`MODRIG.drawFacePreview`). The 10 eye colours match the 10 hair colours and are enabled for the 6 colourable faces (`normal`, `smile`, `frown`, `angry`, `confused`, `eyeroll`) and disabled/dimmed with a note for the 4 fixed stylized-eye faces (`love`, `sleepy`, `crazy`, `gaunt`).
  - **Skin (10):** 6 natural tones (`porcelain`, `light`, `warm`, `tan`, `deep`, `ebony`) + 4 fantasy/metallic tones (`green`, `blue`, `red`, `metallic` — specular chrome metallic silver).
  - **Outfit (10 colour pairs):** 10 dual-tone Beginner outfit palettes (`royal`, `crimson`, `emerald`, `violet`, `sakura`, `obsidian`, `ivory`, `sunset`, `aqua`, `cocoa`) that recolour the Beginner tunic, sleeves, front lapel, trim, strap, and pants live.
  - **Hat (4 Beginner hats):** `none`, `hat_kindergarten` (Yellow School Hat), `cap_blue` (Sky Blue Cap), and `hat_hiking` (Camouflage Bucket Hat), each shown as a live canvas preview (`MODRIG.drawHatPreview`; painted pictures in the Painted style, v26a).
- **Painted style (v25m; all five archetypes since v25p, `isPainted()`):** a character with no appearance yet is set to the painted style (`S.heroStyle="v2"`) when the creator opens. Hair lists `APP_HAIRS_V2` (11 male, 10 female) six per row (four on an upright phone); hair, face and hat tiles use `MODRIG.drawPaintedPreview`; the preview is drawn at scale 8.6; eye colour is enabled on all ten faces; the Outfit tab is hidden (one painted outfit). Gender switch keeps the same style when the other list has it (`m_messy` ↔ `f_messy`), otherwise uses `APP_DEF_V2`. The 5 + 5 list, Outfit tab and fixed-eye faces described here apply to SD / Chibi.
- **Gender switch:** preserves the hairstyle slot index when switching between the 5 Male and 5 Female hairstyles and immediately updates the thumbnails.
- Language switches via the top-right switcher update `lang`, persist `reo.authLang`, and re-render (`applyI18n` → `ccRender`) while keeping the active tab and choices.

### Appearance data (`S.app`)
`{sex:"m"|"f", style, hc, face, ec, skin, hat, suit}`, validated and migrated on load by `appClean` (legacy hairstyle IDs, legacy eye keys `green`/`amber`/`grey`, and legacy `cosmic` skin map cleanly to the current keys).

| Field | Values |
|---|---|
| `style` (male, 5) | `m_crew` · `m_undercut` (default) · `m_messy` · `m_kr_part` · `m_dreads` |
| `style` (female, 5) | `f_bob_school` (default) · `f_shoulder_bangs` · `f_home_bun` · `f_long` · `f_dreads_long` |
| `hc` / `ec` (10 each) | `black` · `brown` · `blonde` · `orange` · `red` · `pink` · `purple` · `blue` · `mint` · `silver` (`APP_HAIR` / `APP_EYE`) |
| `face` (10) | `normal` (default) · `smile` · `frown` · `angry` · `love` · `sleepy` · `confused` · `crazy` · `gaunt` · `eyeroll` |
| `skin` (10) | `porcelain` · `light` (default) · `warm` · `tan` · `deep` · `ebony` · `green` · `blue` · `red` · `metallic` |
| `hat` (4 Beginner) | `none` (new default) · `hat_kindergarten` · `cap_blue` · `hat_hiking` |
| `suit` (10 pairs) | `royal` (default) · `crimson` · `emerald` · `violet` · `sakura` · `obsidian` · `ivory` · `sunset` · `aqua` · `cocoa` (`OUTFIT_PALETTES`) |

### Drawing (`drawHero8(g, X, Y, sc, o)`)
- Feet at (X, Y), units of the 256 px sprite frame, so it is drawn at `sc × 0.34` (`HERO_K`) like the sprites. `o = {dir, pose, t, sex, style, hair, eye, suit, phase, p, dt, noShadow}`.
- **8 directions** in the sprite row order (S, SE, E, NE, N, NW, W, SW). The face, bangs and goggles are front-view drawings wrapped on a turning ellipsoid head; the jacket trim on an elliptic-cylinder body (front and back trim); parts turned away are skipped. The far side of the head is covered by the hair mass along the head's edge. **v22k:** the skull and the face are one skin shape (both outlined first, then both filled with one gradient), so no seam runs down the cheek; in the front 3/4 views (SE, SW) the hair covers the back of the skull behind the ear with a hairline that curves round in front of the ear (the same curve as the side view), spiky / upright get a few hair tips over the nape (`napeHair`), the bald dome takes the skin gradient (`DOME`), and the afro's edge behind the jaw is outlined. **E / W** use a hand-made profile head (nose, mouth, chin, side eye, side bangs by style group, one goggle lens), mirrored for W. The backpack (crystal on the back, blue ring on the side) and long hair change draw order with the direction.
- **Poses** (`heroPose`): idle (breathing, blinking), walk (arm and leg swing, bob; uses the walk phase), attack (sword wind-up, slash and trail), cast (both hands up, orb with a turning rune ring, ground circle), bow (draw, release, arrow flies), sit (legs forward, hands on knees), hit (knocked back, >< eyes, spark), death (falls backwards, × eyes, stays down). Limbs are jointed (`phi` swing forward, `al` spread out), so they foreshorten with the direction.
- **Game pose order** (`drawHeroApp`): dead → death (from `player.dieAt`) · casting → cast · walking → walk · pose flash (`player.pose` / `poseT`) → cast for magic, bow for Rangers, sword attack for the rest · hurt (`player.hurtT`, 0.4 s after taking damage) → hit · sitting → sit · else idle.
- Portraits (player card, Character window doll, Status portrait) use the front view, like the sprites. Other players and NPCs still use the chibi.
- **Preview sheet:** `hero-poses.html` (repo root) draws all 8 poses × 8 directions with the creator's options. Its hero code is copied from `index.html` by `python3 hero-poses-sync.py`; run it after every change to `drawHero8` and review the sheet.

## 28b. Pixel hero switch (v22l, test; removed in v24e)
- The **Pixel hero** switch is gone: `S.pxHero` is forced to `true` on load and `drawHero` always hands the player to `drawHeroPx` (`PIXEL-HEROES.md`). The other players in town use `drawHeroPx` too, with their own look (`c.px`).

## 29. Monster status looks (v21e)
Status effects on monsters are drawn in `drawMon` (helpers `stRecolor`, `stIceBack`, `stIceFront`, `stStone`, `stFire`, `stStars`). For Freeze, Petrifaction and Burning the monster's own drawing is redrawn off-screen, recoloured with canvas blend modes and masked back to its shape (`stRecolor`: two shared off-screen canvases, so it works with every monster, painted ones included (`MONSTER-ART.md`), and needs no `ctx.filter`). Shapes use a steady random per monster (`stR`), so crystals and cracks do not jump between frames.

| Status | Body | Around it |
|---|---|---|
| **Freeze** (Freezer) | icy blue (`color` + `screen` blend), white frost veins | frost patch with cracks on the ground, ice crystals behind and in front, a clear block of ice with shine, icicles, twinkling glints, cold mist rising |
| **Petrifaction** (Petrifaction) | grey stone (`saturation` + `screen` + `multiply`), stone grain and dark cracks clipped to the body | stone base, rubble, sand trickling down |
| **Burning** (Fire Bolt) | charred orange, flickering | orange glow, flame tongues over the body, a big flame on top, embers rising, smoke |
| **Stun** (Crushing Blow) | unchanged | 4 gold stars circling over the head on a dashed ring (front stars bigger), two dizzy swirls |

- Frozen and Petrified monsters stop their animation (the pose is kept from when it started, `mo._fT`). In the last 0.6 s they shake.
- **Start** (`fx` kind `stin`, from `applySt`): Freeze — white flash, ring and ice shards flying out; Petrifaction — dust cloud; Burning — a flare of sparks. The text แช่แข็ง! / แข็งเป็นหิน! / ติดไฟ! pops over it (`st_frz`, `st_ptr`, `st_brn`; `st_stun` is ready for later).
- A Freeze on a Burning monster puts the fire out with a puff of steam. Burning damage ticks show as orange numbers every second.
- **End** (`stout`): the ice shatters into falling shards, the stone crumbles into pebbles. Not shown when the monster dies.

## 30. Arrows and Ranger skill effects (v21f)
- **Arrows are real arrows.** Every Ranger shot (basic attack and every ranged skill) flies as an arrow (`fx` kind `arrow`, `arrowDraw`): dark outline, shaft, steel head and fletching, turned along its arc. A Ranger with **No Arrow** shoots **Byte arrows**: pale-gold metal shaft, white head, gold feathers (the skill's colour), a soft glow and a sparkling trail. Without No Arrow it is a wooden arrow with red feathers. The old round projectile (`proj`) is left only for the magic basic attacks.
- **Aim Strike (v21h; v27a: no cast bar):** the arrow flies at once; when it splits, a white-gold burst and **SPLIT ×N** (แยก ×N) pop at the halfway point, and the extra arrows fan out from there and land 0.1 s apart. The 3 × 3 splash square shows once per cast.
- **Aiming Shower:** the target slides back 2 tiles (12 tiles/s, stops at a wall) with a puff of dust.
- **Focusing:** a ring at the feet and the buff icon (eye, ranger green) in the status island with its time left.
- **Skills Tree requirements:** a skill whose requirement is not met shows a small grey **lock** pill under its tile instead of its level (v23c; before, a pill with the skill name and level, e.g. "Elemental Attunement 5", which was wider than the tile). Tapping the lock (or the tile) selects the skill: a toast says "Learn No Arrow Lv 3 first" and Skill Info opens with the requirement; hovering shows the same text. Skill Info shows a **Requires:** line (red while not met). Lowering a draft of No Arrow drops the drafts that needed it.
- **Status window bonus (v21f):** the green "+N" after a base stat is the derived stat minus the base (`d.s[k] − S.stats[k]`): gear, Blessing, Ranger Mastery, Focusing, Accelerator (AGI) and Star Bless (all stats) all show there (for example DEX 35 +15 with Ranger Mastery Lv 10 and Focusing Lv 10).

## 31. Buff column and monster status chips (v22f)
- **Player buffs / debuffs** (`#fxRow.col`, `fxList()` / `renderFx()`): a column under the player card, one 38 px rounded icon per effect, stacked downward. A dark pill under each icon counts the time left (blinks gold at 3 s or less); a gold badge top-right shows a count (Momentum stacks, Forbear hits left). Debuffs (Burning, Slow) have a red border. Covered: Forbear, Momentum and War Cry (no longer reachable since v22g), Focusing, Evasive Leap, leap shot, Overload Energy, **Accelerator and Star Bless (v22i; the tooltip adds the current AGI / attack speed or All Stats / HIT bonus)**, Blessing, Grace shield, Sanctuary (the last three no longer reachable since v22i), the four herbs, Burning, Slow.
- **Stable icons (v28g).** `renderFx()` (every UI tick, 0.12 s) and `mobStatus()` (every frame) never rebuild their row: `rowSync()` keeps one element per effect (`renderFx.els`, `mobStatus.els`), made when the effect starts and removed when it ends, and `rowPut()` writes only what changed (seconds, badge, `--p`, class, label). Use the same two helpers for any new row of live icons. Hover brightens the tile (`filter`, mouse devices only) and must not move or resize it: a moving hit box flickers at the edge.
- **Click an icon** to open a popover beside it (`#fxTip`): name, Buff / Debuff tag, what it does, time left (live), Forbear hits left. Click it again, or anywhere else, to close it. Its picture and text are built once; only the time-left line changes each second (v28g).
- **Monster status chips** (`#moSt`, `mobStatus()`): under the HP bar in the monster panel, one chip per status with seconds left: Stun, Freeze, Petrifaction, Burning, Gaslighting (Stun is hidden while Freeze / Petrifaction holds the monster). Click a chip for its name and effect.
- **Gaslighting text:** the full skill name ("Gaslighting!") floats once over the 3 × 3 square, larger, instead of a short word on every monster.
- **Illustrated status icons (v22f).** Every icon is a full-colour picture on the 64 × 64 grid with the skill-icon gradients (`fxArt`): a buff from a skill uses that skill's icon (Forbear, War Cry, Focusing, Overload Energy, Blessing, Sanctuary, Divine Grace for the Grace shield, Gaslighting, Freezer for Freeze, Petrifaction); herbs use their item art; new pictures in `ST_ART` for Momentum (three rising red-gold chevrons), Burning (layered flame), Slow (ice-blue snail with a down badge) and Stun (gold stars round a dizzy spiral). The player tile is a 42 px gem frame (gold rim, glossy top, inner shade; debuffs: red rim and red glow) with a **clock sweep**: a dark wedge grows as time runs out (`--p`, against the longest time seen for that effect); under 3 s the tile pulses gold. Monster chips: a 28 px round picture with the same sweep, then the seconds, on a dark pill with a gold edge. The popover shows the picture beside the name.

**v27a: Logging is an attack skill. There is no 5 s cast (`logCharge` is gone) and the bundle flies when the player uses the skill, not at the limit; the ring of logs and the bundle effect are unchanged.**

**Logging effects (v22h), green hologram (`HOLO_G`, drawn without additive blending so it stays green on any ground; Timber!! is cyan).** The 5 s cast is a melee wind-up too (`melee: true` → `physCast`, no spell circle): green motes rise and up to six green hologram logs appear one by one round the Fighter (`logCharge`). While the buff lasts, the Timber Logging built so far circle the Fighter as small green logs, faster and brighter near the limit (`logOrbit`); each log pops "Logging n/m". At the limit `fx` "bundle" (1.3 s): the logs fly together over the Fighter and are bound by two glowing ropes (0–0.35 s), the bundle (`holoBundle`) is hurled in an arc with a trail (to 0.7 s), then the 5 × 5 square lights green, three shockwave rings, two crack patterns, green and gold shards, a 0.4 s screen shake and "TIMBER LOGGING ×n!"; the damage lands on impact. The buff column shows Logging with the log count as its badge.

## 32. Menu tablet (v23i, test)

> **v24b (NIIQ): the REO Pad is retired in landscape.** It repeated the tabs of My Tablet. Bottom right there is now only the **My Tablet** button (`#menuTog.pad-tog.big`, label `t("tab_title")`: "My Tablet" / "แท็บเล็ตของฉัน" / "マイタブレット"; the tablet is the menu, so it is named after it). It is the same size and style as the Chat pill on the left (40 px tall, 20 px corners, 13 px text, 17 px icon) so both corners match. A tap lifts **My Tablet** straight away on the last tab used (`tabLast`, Character Stats at first); while the tablet is up, a tap beside it (where the button is) lowers it. `#botR` always has `menu-off`, so `#pad` is never shown in landscape; `S.menuHide` is no longer used. **v24c exception: phones** (small landscape, stage class `ph`) get the REO Pad back as described below, with `S.menuHide`, and the old windows instead of My Tablet (see §32b). Portrait is unchanged (8-button bottom bar). The notes below describe the old pad.

In landscape the 3 × 3 menu sits on a handheld tablet, **REO Pad** (`#pad` → `.pad-scr` → `#menu`). The bezel is always dark navy; the screen uses `--panel`, so it follows Light / Dim. The screen's top line shows the name (`t("pad_name")`), the clock (same text as the clock island) and a battery.

- **Lift** (`S.menuHide` false, `#pad.lift`, about 1 s): the tablet swings up from below the screen edge (`padUp`: perspective rotateX 64° → −7° → 0, small overshoot), the screen turns on with a CRT line (`.pad-line`), then the top line and the 8 buttons pop in one by one (45 ms apart). Sound `padUp`.
- **Lower** (`#pad.drop`, about 0.6 s): the screen collapses to a line and goes dark, then the tablet swings back down (`padDown`). Only then does `#botR` get `menu-off`; the toggle is hidden while it drops. Sound `padDown`.
- The toggle above the tablet is a chevron; when the tablet is down it becomes a tablet icon with "Menu".
- Loading a save shows the saved state with no animation. `prefers-reduced-motion` skips the animation.
- Portrait is unchanged: `#pad` and `.pad-scr` are `display: contents`, so the menu is still the bottom bar (9 buttons since v28r).

### 32b. Tablet windows (v23i, test, after the user's reference images)

In landscape the menu pages no longer open as separate windows. They open on one big tablet, **My Tablet** (`#tabDev`), centred above the hotbar (no hands: removed after review). Portrait still uses the old windows.

- **Frame:** lilac bezel, navy dotted screen, home bar. Header: planet logo, title (`t("tab_title")`), a palette button (customise), nine tabs (Character Stats, Inventory (Thai "ไอเท็ม"), Skills, Quests, Social, Shop, **Idle Settings** (v24b, the old Idle Settings window; the gear badge on the Idle button opens this tab), **AI-Droid** (v28r), Settings) and a round close button.
- **Icon-only tabs (v24c, NIIQ).** The tabs overflowed the header, so they are now icon-only buttons (50 × 44 px; 44 × 40 on compact screens; 35 × 38 since v28r under 900 px wide, where the title drops to 21 px) with colourful, animated SVG icons (`TB_IC`, built by `tbIcon`, 32 × 32 viewBox, CSS classes `.tbi-*`). The page name is the button's tooltip (`title`) and `aria-label`. Each icon has an accent colour (`--ac`) used for the open tab's inner ring and glow.
  | Tab | Icon | Motion |
  |---|---|---|
  | Character Stats | purple profile card, face + three stat bars (pink, gold, mint) | the bars pump in turn, the head nods |
  | Items | orange bag with buckle, cyan and pink sparkles | the bag hops and squashes, the sparkles twinkle |
  | Skills | gold star, dashed blue orbit, two sparks | the star pulses and turns, the sparks orbit |
  | Quests | parchment scroll with red seal, yellow "!" badge | the "!" bounces, the scroll wobbles |
  | Social | two friends (pink, teal), red heart | the friends bob in turn, the heart floats up |
  | Shop | stall with red / white awning, gold coin | the coin spins, the awning sways |
  | Idle Settings | purple-capped hourglass, gold sand, "z" | the sand runs down, then the hourglass flips; a "z" drifts up |
  | AI-Droid (v28r) | cyan manta wings around a small gold disc | it floats and beats its wings |
  | Settings | blue gear meshed with an orange gear | the gears turn against each other |

  Only the **open** tab loops its motion; the others stand still (no hover motion), and all nine are there as soon as the tablet is up (no pop-in). The tab row is rebuilt only when its HTML changes (`_tabTH`), so live updates (HP, SP, EXP) do not restart the motion. `prefers-reduced-motion` stops all of it. The icons are full colour on every screen colour (light and dark).
- **Character Stats** (`m_charstat`) is the old Character and Status pages in one tab (`winId` "char"; opening "status" in landscape opens it). The small REO Pad hides its Status button in landscape.
- **Customise** (palette button next to the title): a panel with four rows of swatches, frame plain colour (lilac, mint, peach, sky, rose, lemon, graphite), frame pattern (none, stripes, dots, check, rainbow), screen plain colour (dark: navy, plum, berry, forest, ocean, cocoa, night; light: cream, blush, mint, sky, lilac) and screen pattern (none, dots, grid, stars, stripes, waves). Saved in `S.tabSkin` `{fc, fp, sc, sp}`; default lilac / none / navy / dots. The frame is the tablet's own background behind a transparent 8 px border; the screen is `.tab-bg`. The header follows the set: the title and tab text are white on dark screens and dark ink on light ones (`#tabDev.lite`), tabs and the close / palette buttons are a lighter (dark screen) or darker (light screen) shade of the screen colour, and the open tab is a pale shade of the frame colour. Screen patterns are white on dark screens and dark on light ones (`--pc`).
- **Screen:** character card on the left, page card on the right (`#tabScr`, built by `tabRender`).
  - Character card: always 300 px wide. Name, archetype and class, Lv chip, the hero (`dollCv`) on a halo, CP, Job Lv (or the gold Archetype Trial button once a Beginner reaches Job Lv 10). On Character and Inventory the 10 worn slots (56 × 56 px rounded squares) sit in two columns beside the hero (tap = item info, drag = hotkey bar); a worn slot shows its rarity as a short bar along the bottom.
  - **Character card v23k (NIIQ reference).** Header: name and archetype on the left; the Lv pill with **Job Lv** under it on the right. On Character Stats and Inventory the 14 worn slots (56 × 56 px; 48 px when the screen is under 720 px tall) sit on a 4 × 5 grid: top row Head, Overhead, Aura, Face; left column Body, Mainhand, Leg; right column Arm, Offhand, Foot; bottom row Right-Wrist, Left-Wrist, Right-Finger, Left-Finger. The hero is in the middle (columns 2–3, rows 2–4) on its halo, with the purple **CP** pill under it (and the gold Archetype Trial button under that once a Beginner reaches Job Lv 10). The paperdoll (`#dollCv`, 560 × 680) keeps a **constant hero scale** (`3.85` in 2.5D / `3.75` in Pixel) across every gear and costume—wings and oversized weapons extend behind the 14 equipment slots (`z-index: 1` vs slots `z-index: 3`, CP pill `z-index: 2`) and clip cleanly to the `.tb-eqg` equipment area (`overflow: hidden`) without leaking outside the equipment panel or tablet. A worn slot shows its icon, `Lv N` top-left, `+N` top-right and its **stars along the bottom** (9 px, outlined, the same as the inventory cells; the rarity bar is gone); an empty slot shows a grey line icon for what goes there, with R / L on the paired positions. **Double-click (double-tap) a worn piece to take it off** (also on the Item Info icon of a worn piece). Under the grid: a **COSTUME** box with 4 dashed slots, each with a grey icon and its name: **Head, Clothes, Weapon, Wings** (v24a; `COS_SLOTS`. v25b: in Light mode the COSTUME box and worn costume slots use a bright lavender-ivory fill with a gold border matching the Light card—and keep the dark navy + gold fill in Dim mode; Cash Shop `.dot.cos-dot` icons follow the same Light/Dim split. A single click on any of the 4 worn costume slots selects it and opens its Item Info / shows the double-click hint; **double-click (double-tap) removes it** back into the bag, matching worn gear slots; tapping an empty slot wears an owned matching costume or points to the Cash Shop), and a **Title** row (label "ฉายา" + a purple pill with the title shown and its bonus line, or "No title / Tap to choose"). **Title picker (v24a, mockup):** tapping the pill opens a small pop-up (`#uiPop`, `popOpen("title")`) listing four titles (`TITLES`: Horizon Walker, Monster Hunter, Gadolinium Guardian, Stargazer, each with a bonus line) and **No title**; each row has a **Show** button (the shown one says **Showing**). Show closes the pop-up and puts the title in front of the name as **"[Title] Name"**: on the card header (title 13 px, gold-brown) and on the hero's name tag in the world (`titleTag`: title gold, 1.5 px smaller). Saved in `S.title`. The bonuses are not applied yet. The portrait Character window's title row opens the same picker. If the card is taller than the screen it is swiped. Pages without worn slots keep the hero + CP card.
  - Page card: page title and Bytes / Tokens, then the page. Own layouts (`TB_PAGE`): **Inventory** (filter chips All / Usable / Equipments / Other / Quest / Cash, item count, slot count, sort, one grid of plain cream item cards: fixed **56 × 56 px** cells (1.5 px border, 15 px corners), 6 columns spread across the width (`justify-content:space-between`) with 10 px row gaps, so 6 × 5 = 30 cells fit the page (more items are swiped), and empty dashed cells pad it to 30 or to a full row; the item icon is 34 px, the same as a worn slot's (no rarity ring; gear shows its stars at 9 px so five fit the cell, centred along the bottom with an outline, and its icon sits 5 px higher) with "× qty", +refine and lock; the filter chips swipe sideways and keep 3 px below them so the selected chip's shadow is not cut; footer hint, Expand, Sell; hold an item to pick items to sell), **Character Stats** (points left and Auto on the left, **Reset alone at the far right**; no level / HP / SP bars since v24a; six stat rows: coloured letter badge, name, what it raises, value + bonus, cost, +1 / +10; the sub-stats grid; the title and guild rows were removed in v24a). **Reset asks first (v24a):** a pop-up "Reset stats?" says every stat goes back to 1, the points come back and Auto turns off, then shows the price: **the first reset is free, each one after costs 1,000,000 Bytes** (`stResetCost`, counter `S.stResets`); Reset is greyed out with a warning when Bytes are short; Cancel or a tap beside it closes it. With nothing to reset it only says so (no charge). The portrait Status window uses the same pop-up. Skills, Quests, Social, Shop and Settings show their old window content without the window frame, in the tablet's colours (next to be redesigned).
  - **Inventory has three columns:** worn slots (character card) / items / Item Info. The Item Info column is always there: it shows the picked bag item or worn piece, or "pick an item" when nothing is picked; its × clears the pick. It is flat: no shadow (the light-window shadow `#wins .win.lt` is overridden), plain cream; its action row wraps when the column is narrow.
  - On the other pages Item Info and Skill Info open as a drawer over the right side of the screen, with its own close button. **v24a:** Skill Info for a tile in column 4 or 5 opens on the **left** instead (over the character card, sliding in from the left; `skSide`), so it never covers the tile that was tapped.
- **Light / Dim panels (v24a):** every tablet page, card, drawer, the Customise panel and the pop-ups follow **Settings > UI mode** (`S.uiMode`: System / Light / Dim; `uiDim()`): Dim (or System on a dark device) puts `#tabDev.dim` on, with slate panels (`#2f2d40` page, `#36344a` cards, `#ece8f6` ink, `#8f7bd8` accent) and the same colours for the embedded old pages (`--w-*`). The round sun / moon button next to the palette switches Light ↔ Dim, and the Customise panel has the same three choices on top.
  - **Loose Item Info layout (v23k, NIIQ).** In the Inventory column and in the drawer, Item Info drops the white card and spaces its parts out (same sizes, no zoom; `infLoose` makes `invDetail()` emit `.inf.loose`): top row = 72 px icon + name (17 px) / stars, rarity and slot pills / REQ pills, 12 px apart; LOCK (28 px) under the icon with a divider running to its right; Compare's "compared with equipped" lines; the stat table in its own white box (1.5 px border, 14 px corners, 10 × 14 px padding, 13.5 px text on 24 px rows, values right-aligned); the set pill and its (3) / (6) lines at 12 px; a divider; the price pill on the left; the action buttons (34 px) pinned to the bottom of the column. 12 px between parts. If a piece has many lines the column is swiped. Consumables use the same order (icon + name / category, divider, description, price, quantity and Sell at the bottom). The floating Item Info window (portrait) keeps the card layout of §19.
- **Rare Earth boot screen (v24c, NIIQ).** The tablet's screen shows the Rare Earth logo (`.tab-splash`: the purple gem of the login screen, "Rare Earth" and a gold "ONLINE", on a deep purple glow) between dark and page. **Lift:** the screen turns on to the logo (the gem pops in at 0.26 s, the words at 0.38 s, a light sweep crosses it), at 0.62 s a white flash turns it into the page (logo gone by 1.0 s; the header and page fade in from 0.64 s); `lift` is removed when the logo animation ends (`tbSplIn`), not when the swing ends. **Lower:** a white flash turns the page into the logo (0.09 s), the logo holds, at 0.42 s the screen turns off (`.tab-line`), at 0.54 s the tablet goes down (0.42 s) and the backdrop fades from 0.6 s. `prefers-reduced-motion` skips it. `#tabDev` pins `align-items:stretch; gap:0`: the generic `.drop` class (`display:flex; align-items:center; gap:8px`) used to re-centre the screen while it was lowered.
- **Kept page (v24c).** Lowering moves the page out of the document into a fragment (`_tabKeep`, so its ids do not clash with the old windows); the next lift puts it back and patches only what changed (`setHTML`) instead of building it again.
- **Phones (v24c, NIIQ).** A small landscape screen (stage height ≤ 540 px or width < 760 px: stage class `ph`) is too cramped for the tablet, so it keeps the old landscape menu: the REO Pad (3 × 3, with Status) that the toggle lifts and lowers (`S.menuHide`), and the menu pages open as the old windows (Character and Status separate; `useTab()` is false). On phones the windows sit above the status islands (`.L.ph #wins` z-index 9). Rotating or resizing to a bigger screen switches back to My Tablet.
- **Lift** (opening any menu page while nothing is open): the tablet swings up from below (`tabUp`, **0.42 s** since v24b, was 0.62 s) with its screen dark; at 0.18 s the screen turns on like the REO Pad's (`.tab-line` reversed, 0.18 s: a bright line opens up, then the dark fades), the screen content fades in (0.24 s from 0.24 s), the game behind dims and blurs (0.25 s). Switching tabs does not animate the tablet.
- **Lower** (close button, Escape, or a tap beside the tablet; v24c: after the logo, see above): first the screen turns off like the REO Pad's (`.tab-line`: it goes dark and a bright line collapses, 0.18 s), then `tabDown` moves at the **same speed as the lift** (0.42 s, starting at 0.14 s; v24b, was 0.45 s after 0.3 s) and the backdrop fades (0.3 s from 0.22 s); then it hides. Opening a page while it is going down lifts it again.
- **Live updates** patch the page in place (`setHTML` / `morphKids`): only changed nodes are touched, so the item under the mouse keeps its hover and tooltip while HP, SP or EXP change (before v23j the whole page was rebuilt every few ticks and icons flickered on hover). The old windows use the same patch when the same page redraws.
- **Inventory scrolling:** the page body (`.tb-body`) is the only scroller; the item grid no longer scrolls on its own (it had a second scroll bar).
- The hotbar stays above the dimmed backdrop, so potions and skills can be used and items or skills dragged onto it while the tablet is up.
- Opening a non-menu window (Pocket Dimension, tent…) takes the tablet away at once and uses the old window.

## 33. Scrolling: swipe, no scroll bars (v23j, NIIQ rule)

- **No scroll bar anywhere** in the game: a global rule hides them (`*{scrollbar-width:none}` and `::-webkit-scrollbar{display:none}`). Do not bring one back for a single panel.
- **One scroller per page:** never nest two scrollers that move the same way (the tablet Inventory had the grid and the page both scrolling, which showed two bars).
- **Swipe to scroll:** touch scrolls natively. Mouse and pen: press and drag anything that scrolls (`dragScroll`, the `DS` state); it starts after 6 px, follows the pointer, and glides a little on release if the pointer was still moving. The click that ends a swipe is eaten. The mouse wheel still scrolls. Text fields, sliders and the game canvas keep their own drag.
- **On a draggable item** (`[data-dnd]`, e.g. a bag item): a quick up / down move (within 200 ms of the press, mostly vertical) scrolls the list; a sideways move, or any move after a 200 ms hold, drags the item as before (§25). Holding still for 450 ms still picks items to sell.

## v24l: class stripe and better / worse arrows (NIIQ)

- Gear cells (bag) and worn slots have a 5 px **class-colour stripe** on the left edge (Beginner grey, Fighter red, Ranger green, Spellcaster violet, Supporter amber). Own-class gear in the bag shows a **green ▲** (CP goes up if you wear it) or a **red ▼** (CP goes down) at the top left, right of the stripe. Other classes' gear has no arrow.
- Gear cell rows: top row = arrow or Lv (left) and +refine (right); then the icon (30 px in the tablet); then the stars. A lock sits on the left beside the icon, which moves right. Nothing overlaps in the tablet grid, the classic Inventory or the worn slots. Rules and code: `ITEMS.md` (v24l).
- **Item Info column shadow (NIIQ).** In the tablet's Inventory the Item Info column (`.tb-col`) had no card shadow, so its bottom edge looked unfinished next to the character card and the page card. It now uses the same `0 4px 0` shadow, top highlight and gradient as `.tb-main`, in light and dim. Checked in light (cream screen) and dim (night screen) with the stripe and arrows.

## v27a: active combat UI
- **Dodge button** (`#dodgeBtn`): blue, two pips = charges, a sweep for the next charge, grey in town. Its border pulses gold while a red circle is on you. Desktop: beside Idle, to the right of the hotkey panel. Portrait: above Idle. **Phone landscape: at the left thumb, above Chat** (54 px), because the menu tablet covers the right end of the bar.
- **Red circles:** the rim turns solid gold for the last 0.5 s, the Perfect Dodge window. A Perfect shows "PERFECT!", a gold ring and slow motion (none with reduced motion).
- **First circle:** one tip per character says how to dodge (Space or the button, by input type).
- **Break gauge:** a thin gold bar under a monster's HP bar once it has been hit; "BREAK!" (or "INTERRUPTED!") and stars when it is full. The target panel shows a Broken chip with the time left.
- **Marks / Halos:** up to 5 pips over the target's HP bar. **Counter:** a buff icon with its time.
- **Logging slot:** green glow with a full bundle, dim with no logs.

## v27c: AI-Droid halo setting
- **Settings > Graphic > AI-Droid halo:** a preview (`#droidPrev`, drawn by `DROID.prev()` from `dmgPrev()`) beside 8 colour buttons in a 4 x 2 grid, at least 44 px high. The choice applies at once and is saved as `S.droidHalo`. Rules and colours: `AI-DROID.md`.

## v27d: tent window
- **Setup a tent** (`WIN.tent`, 440 x 600): preview (`#tentPrev`), 3 design buttons with their own small previews in the chosen colours, 8 colour sets shown as six-colour strips (4 x 2), then **Set up here** or **Pack up the tent**. Choices apply at once, also to a tent that is standing. Drawn by `tentPrev()` from `DROID.prev()`.

## v27g: hotkey rows and EXP bars (NIIQ)
- **Rows.** The bar has 32 free slots in three rows, from the bottom up: `1`–`0` (10 slots + the TABS key), `Q`–`[` (11), `A`–`'` (11). New rows appear on top; the number row never moves.
- **TABS** (`#hotTabs`): each press shows 1/3 → 2/3 → ALL → 1/3. The choice is saved (`S.hotRows`, default 1).
- **Hidden rows** keep their skills and items, but their keys do nothing until the row is shown. Idle and auto-potion read every slot, hidden or not.
- **Keys** are read by position (`KeyboardEvent.code`), so they work with a Thai or Japanese layout. Ctrl / Alt / Cmd combinations stay with the browser. `M` is still the World Map.
- **Slot size** `--sl` (set in `layout()`): 46 px on desktop, 40 px on compact landscape, 36 px under 812 px wide, 44 px in portrait (less on phones narrower than 356 px).
- **Portrait:** the number row stays 5 × 2 with a tall TABS key in a 6th column; each added row takes two lines of 6.
- **EXP bars** (`#xpRow`): Base EXP (gold) and Job EXP (green, with `Job Lv / cap`) side by side under the slots, percentage with 3 decimals, `MAX` at the Job cap. Colours, the same in Light and Dim: solid indigo track `#34375f`, deep gold fill `#dd8c0c → #ad6200`, deep green fill `#22a868 → #117043`, white text with a dark outline, so the numbers read on the fill and on the empty part.
- **Dodge and Idle** (`#actC`) stand to the right of the panel, level with the bottom row (portrait: Dodge above Idle; phone landscape: Dodge stays at the left thumb).
- **Bar height** is published as `--hbh` on `#stage` (a `ResizeObserver` on `#hotWrap`). Anything placed above the bar must use it, never a fixed number: today the NPC dialog, the status bar, the tablet, and in portrait the chat, the monster panel and the announcement.
- **Open chat** in wide landscape narrows (360 → 280 px) so it does not slide under the bar.

## v28b: combine shards
- Since v28s a tab of the AI-Droid page (§36), not a window; two columns on the tablet, one where it is narrow. A note and **Combine all** on top, then 15 rows: shard picture, arrow, full ore picture, name, a bar with the count out of 10, full ores owned, and a **Combine ×n** button (44 px high). Kinds the player has none of are dimmed. The list is swiped like every other list.
- **Windows stay above the HUD** on every landscape screen, not only on phones (`.L #wins`, z-index 9). It was made for the status islands, which moved into the minimap panel in v28t.

## 34. World Map tablet (v28m, NIIQ)
- **A tablet of its own.** In landscape the globe button and **M** lift the World Map tablet: the frame, size, lift / lower motion and colours of My Tablet (`#tabDev.map`), but no menu tabs, no character card and no palette button. The header has a blue planet, "World Map", Bytes / Tokens, light / dim and close. Opening it over My Tablet puts that one away and lifts this one (`tabSolo`). My Tablet does not list it, and `#menuTog` always opens My Tablet, also while the World Map tablet is up.
- **Left:** the picture (3:2, `wmPic`), then four facts of the chosen map: monster level, recommended CP, entry needs, boss. The picture is as large as the height allows, and leaves at least 342 px for the card.
- **On the picture:** each map is one tap area (`WM[id].a`, an outline in pixels of the 1536 × 1024 picture) and a name plate (`WM[id].p`) with its levels. A lock = not visited yet. The green pin = the character. The chosen map has a gold outline and a cream plate. The character's map is chosen when the tablet opens.
- **Right:** name, five pages, teleport button. The open page stays when another map is tapped, so maps can be compared.
  - **Monsters:** picture, level, element, Aggressive, HP / EXP / Bytes; the boss is last, with a gold frame. A tap opens its drops.
  - **Drops:** monster pictures on top, then every drop of the picked one with its chance (★ Elite = Elite only).
  - **Ores:** what the AI-Droid can dig up, shard % and full ore % side by side (`DIG`).
  - **Info:** description, connected maps (tap to go to them), gear and teleport notes. **Quests:** the quests of the map. The town has only Info and Quests.
- **When teleporting is not possible,** the button is grey and says why.
- **Fit:** every page of every map fits without swiping at 1280 × 720 and 1400 × 800. On lower screens (about 600 px) the card is swiped and fades out at the edge where there is more (`wmFade`); never a scroll bar (§33).
- **Portrait and phones** (`.P`, `.ph`) keep the window with the same picture and Map Info beside it. In portrait the picture is swiped sideways and starts at the character.
- **A new map** needs an entry in `WM` (plate and outline) and room in the picture.

## 35. Refine Forge (v28p, NIIQ)
- **Opened only by talking to Captain Veyra** (`openWin("refine")` after one line of dialogue). It closes when the player is more than 5 tiles away (`rfNear`), like the Pocket Dimension.
- **Landscape:** a tablet of its own, like the World Map tablet (`TAB_SOLO`, `tabSolo`, `#tabDev.map.forge`): an anvil, the title, Bytes / Tokens, light / dim, sound on / off and close. **Portrait and phones:** a normal window; the sound button stands beside the tabs.
- **Left:** Veyra (`modular/npc/parts/veyra_forge.webp`: `NPC_Captain_Veyra.png` cropped to x 120–920, y 0–760 and scaled to 520 × 494), who comments on the result, the tabs Worn / In the bag, and the gear with its + and rarity colour.
- **Middle:** the piece in a ring filled to the chance, + now and next, the chance in large digits (green from 70%, orange from 13%, red below), a 20-step track in 9 groups, and each stat before → after.
- **Right:** every material with its picture, the amount needed and owned and where to get it (the one or two best digging maps, worked out from `DIG`), the fee, what a miss costs, **See every rate** (the whole table, the piece's step marked) and the red button. When something is missing the button is grey and says what and how many.
- **An attempt:** the hammer falls twice (0.64 s), then everything is taken and rolled in one step (`rfHit`), so closing the window before that costs nothing. The result lies over the middle card for 1.25 s and never blocks the next tap. From +15 the server announcement follows 1.5 s after it (v28q); it shows above any tablet, and in portrait at the top of the screen while the forge is open.
- **Layout:** `.rf-w` is a container: one column, two from 560 px, three from 940 px. In one and two columns the gear is a strip that is swiped sideways. No scroll bars (§33). Light and Dim.

## 36. AI-Droid card and page (v28r, NIIQ)
- **Card** (`#drc`, 146 px wide): 8 px right of the character card, same panel colours, rounder corners. Round picture 44 px, name, teal Model Ver. pill, green bar with %, one status line (green while it works). A click opens the AI-Droid page on the tablet, or as a window in portrait and on phones (v28s, NIIQ); right click or long press opens the small AI-Droid menu under the card. Under the character card in portrait and in landscape under 840 px (`.nar`).
- **Landscape under 1,120 px (`.cmp`):** the map name and the target panel start at 88 px, and the map name hides while a target panel is shown.
- **Page** (`WIN.droid`, tablet tab or 480 × 620 window): two tabs on top, **Work & Agents** and **Combine shards · n** (n = full ores ready, v28s). The card opens the first one. Work & Agents: picture, version, progress; action buttons; AI-Agents rows with Send / Change map / Call back. Send opens the visited fields as buttons under the row. A locked agent shows the version it needs and its price. On lower screens it is swiped.
- **Menu:** nine buttons, 3 × 3 on the REO Pad and one row of nine in portrait.

## 37. Right column and VIP icon (v28t, NIIQ)
- **Status row** (`#netBar`, last part of `#mmWrap`): FPS, ping, online, clock under the map in the same panel. 14 px icon + 11.5 px number, spread over the width; no labels (unit in the tooltip). Portrait: 2 × 2, 12 px icons, 10 px numbers. Collapsing the map hides only the picture; the row stays. Landscape phones (`.L.ph`): the row sits between the map name and the map, because the raised REO Pad covers the bottom of the panel; the zoom buttons are at the top left of the map for the same reason. Colours and thresholds as in §13.
- **Portrait:** the row at the top edge is gone, so the character card and minimap start at 8 px, the map name at 152 px and windows at 6 px.
- **No quest list on the main screen.** Only the minimap stays in the right column; quests are read on the tablet's Quests page. Its rows have **Auto** (filled) and × (abandon; not on Main and Job quests); Track / Tracking is gone.
- **VIP icon:** first tile of the buff column (`#fxRow`), gold crown with a red gem on violet, the label `VIP` where the others show time left. It is there as long as VIP is on and has no countdown sweep. A click opens the usual card with what VIP gives.

## 38. Announcement and monster panel (v28u, NIIQ)
Top centre in landscape, from the top edge down:

| Layer | Top | Notes |
|---|---|---|
| Announcement (`#announce`) | 12 px (6 px under 840 px wide) | 9 s, one at a time |
| Monster panel (`#mobC`) | 72 px; 88 px from 840 to 1,119 px wide | **Never moves for an announcement** |
| Map name (`#banner`) | 12 px; 88 px from 840 to 1,119 px wide | Shifts down 60 px under an announcement where it starts at 12 px. Hidden while both an announcement and the monster panel show |

- The bar has to end above the panel. Desktop and tablet: one or two lines fit. **Phones in landscape (`.ph`):** no speaker icon, the System / GM tag runs in the line of text, 11.5 px type, so the longest GM text (90 letters) still ends above the panel, down to 568 × 320.
- Portrait is unchanged (§16): the announcement sits above the monster panel near the bottom.

## 39. Monster panel width (v28v, NIIQ)
- **The panel is as wide as its name line needs.** Tag (Elite / Boss), name, level and element always stay on one line; before, a long name pushed the element onto a second line and the HP bar down with it.
- **Base width** (short names): 300 px, boss 380 px (less on small phones); portrait 260 px. The longest name today (Japanese, Elite) needs about 330 px. Status icons and the warning wrap inside the panel and never widen it.
- **Portrait:** the panel may use the space from 60 px (right of the Chat button) to 8 px from the right edge. It is centred on the screen while it fits there; a longer name makes it grow to the right.
- **Still too long** (narrow phones): the name's type shrinks in 0.5 px steps down to 10 px (`mobHead`), then it is cut with "…". At 360 px wide every name fits; at 320 px a few are cut.
