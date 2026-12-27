# World Map, Teleport and Announcements

> Part of the REO docs. Code: `WORLD MAP` and `HUD v17` sections in `index.html`. Status: working; economy numbers are first guesses.

## 1. World Map & Warp Portals
- Open with the globe button in the minimap header, or press **M**.
- **v28m (NIIQ):** a painted picture of the world (`images/maps/worldmap.webp`, 1536 × 1024, 402 KB; source `WORLDMAP-no-name.png`) with 11 places. In landscape it opens on its own tablet, in portrait and on phones in the old window. Layout: `UI-UX.md` §34. Neighbours and routes come from the portals.
- Tap a land or its name plate to see that map. The plate shows the name (in the chosen language), the monster levels and a lock if it was not visited yet; the green pin marks the character's map.
- **Swirling Vortex Warp Portals (`PORTAL_THEMES` / `drawPortalVfx`, v25b):** Each warp portal renders as an animated swirling energy vortex with a live miniature scenic window of the destination map's atmosphere inside its open center (`getPortalScene`), matching color-coded nameplate and minimap marker:
  1. **Town (`town`):** Blue swirling vortex (`Gadolinium` town crystal & colony preview).
  2. **Field (`field`):** Green swirling vortex (`Field 01`–`03`, `Geosyncline`, `Road to the Ruins` destination previews).
  3. **Dungeon (`dungeon`):** Red swirling vortex with crackling jagged electric sparks (`Ashfall Ruins`, `Promethium Hollow`).
  4. **Special Area (`special`):** Purple swirling vortex (cosmic nebula & floating crystal preview).
- **Auto-hunt portal safety:** While Idle Auto-Hunt is active (`S.idle`), players cannot accidentally enter or exit warp portals; only Quest Auto-Navigation (`player.nav` routed via `routeTo`) walks through portals automatically.

## 2. Teleport
| Rule | Value |
|---|---|
| Price | **150 Bytes per map passed** (Town → Field 02 = 300; Field 03 → Geosyncline = 600 via Field 02, Field 01, Town). Same map: not allowed |
| Gate | `GATE`: Phosphor Mire Lv 15+ / CP 1,200+; Magnetic Highlands 20 / 1,600; Geosyncline 25 / 2,000; Ruins 30 / 3,000; Abyssal Trench 35 / 4,500; Ashfall Ruins 40 / 6,000; Promethium Hollow 45 / 8,000. The teleport button is disabled and says what is missing |
| Where | **Only maps the character has already visited.** Others show a lock, and the button says to visit the map once |
| Arrival | at the entrance that leads back toward town (Town: the plaza) |
| Minimap Return to town (v21) | costs the same as teleporting to Town (150 Bytes per map passed); the button's tooltip shows the price; blocked if Bytes are short |
| Side effects | ends Idle; blocked while dead or while changing map; blocked if Bytes are short (the button says how much is needed) |

**Visited maps** are saved (`visited`). Saves from before this version get a guess from progress: Town always; Field 01 if the character has any kills, level or EXP; Field 02 if the main quest reached chapter 5; Field 03 if it reached chapter 7. The map the character stands in always counts.

## 3. Map Info (5 tabs)
This table is the old window (portrait, phones). The tablet has Monsters (with the boss), Drops, Ores, Info and Quests: `UI-UX.md` §34.

| Tab | Shows |
|---|---|
| Map Info | description, recommended CP, monster levels, monster count (+ Elites), boss, connected maps |
| Monster | name, level, element, HP, EXP (Base / Job), Byte range; aggressive monsters also show Fast (speed ≥ 2), Ranged / Magic with range, and their skills; Elite note |
| Boss | level, HP, element, EXP, Bytes, respawn, mechanics text, reward list (per boss: its heart item, its fixed drops, gear of its tier) |
| Item Drop | per monster: each drop with its chance (rare earths: the shard, then the full ore marked "Elite", v28c), Refine Ore chance; equipment tier and chance; **digging (v28b):** every shard and full ore of the map with its picture, full name and % per tile (`DIG`) |
| Quests | quests for that map (hunts, Elite hunt, boss hunt; in Town the main quest), with status or an Accept button |

**v28m:** the info of an unvisited map can be read too (before: only a lock message). Teleporting there still needs a visit.

## 4. Announcements (mock-up)
- Shown as a bold bar at the very top centre for 9 seconds, one at a time (queued). **System** = amber bar, **GM** = blue bar. Also written to the System chat tab. It does not move the monster panel (v28u, `UI-UX.md` §38).
- The system sends one **every 5 minutes**, rotating 4 sample messages.
- **Refining (v28q, NIIQ):** a success from +15 to +20 is announced by the system with the player, the + and the item (`rfHit`, text `ann_refine`). Until there is a server only the player who did it sees it; with a server, `announce()` is the place to send it to everyone. While a tablet is up the bar shows above it.
- **Only the system or a GM can post.** Until there is a server this is a test switch: Settings > Other > "GM mode (test)" shows a text box plus "Announce" and "Preview system announcement". The switch is never saved. A real GM check needs a server.

## 5. Open questions
1. Teleport price curve (per map vs. distance, free first teleport, cooldown, daily limit).
2. Should teleport be allowed from inside a boss fight or a party?
3. Real GM roles and who can announce, plus per-channel or per-map announcements.
4. The picture has 11 places (`WM`: plate and outline of each map); a new map needs room in the picture.
5. Map Info of a gated map shows an extra row **Entry needs** (Lv + CP). The Monster tab shows an Aggressive line with the skill names.
