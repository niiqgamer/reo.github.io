# Gadolinium Field 01 — ทุ่งแกโดลิเนียม 01

> Part of the REO docs. Rules and glossary live in `REO-INSTRUCTIONS.md`.
> Sub-title: **Outskirts of Gadolinium / ชานเมืองแกโดลิเนียม**. Recommended CP **150**. Upper-right portal (30, 2) → Field 02. Each monster type also has 1 Elite (see `FIELD-02.md`). Idle rules moved to `IDLE.md`.

First hunting map, reached through the **east gate portal** of Gadolinium.

## 1. Travel

| Portal | Tile | Goes to | Arrival |
|---|---|---|---|
| Gadolinium east gate | (46, 24) | Field 01 | (5.5, 26.5) |
| Field 01 west portal | (2, 24) | Gadolinium | (44.5, 24.5) |

- Stepping within 0.6 tiles of a portal starts a 0.38 s fade, swaps the map, then saves.
- **Arrival rule:** you always appear on the walkable tile nearest to the destination map's portal that leads back to where you came from (1 tile away). Never a random or fixed coordinate. Warp scrolls (Fly Wing) and Return to town are the only exceptions: they go to a random tile / the town center.
- Safe zone: no monsters spawn within 7 tiles of the west portal.

## 2. Map

98 × 98 tiles (the original 49 × 49 layout scaled 2×; props keep their size, 3× monsters, 2 Elites per kind; portals sit 2 tiles from the map edge), alien meadow (teal grass, glowing flowers), winding dirt paths, two glowing pools, giant mushrooms, crystal clusters, mossy rocks, teal-canopy forest edge.

**Origami look (v26d, Settings > Graphic > Map art):** mid-teal ground sheets, sand-coloured kraft path, blue-green pleated pools with paper lily pads, teal and violet umbrella mushrooms, green and teal fir and dome trees. Same tiles, blocks and spawns as the normal look.

## 3. Monsters (passive — they never attack first)

Art and animation: `MONSTER-ART.md`.

**Packs (v21c):** besides the scattered monsters, the map has 3 packs, one per kind (Lumite ×6, Crawlix ×5, Oculoth ×4, normal monsters, no Elites). Each pack gathers within 2.5 tiles of a centre picked at load inside that kind's zone (at least 8 tiles from portals, 14 tiles from the other packs), wanders only 3 tiles around it and respawns next to it. When one member is hit or spots you, every member within 10 tiles charges too.

| ID | Name (EN / TH) | Lv | HP | ATK | DEF | Atk speed | Base / Job EXP | Bytes | Drop | Count | Zone (x) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `lumite` | Lumite / ลูไมต์ — floating purple jellyfish with a small white face | 1 | 60 | 10 | 1 | 1.6 s | 9 / 6 | 1–2 | Lumite Gel 45% | 9 | 5–24 |
| `crawlix` | Crawlix / ครอลลิกซ์ — crystal-backed crawler | 3 | 125 | 17 | 4 | 1.5 s | 21 / 13 | 3–6 | Crawlix Shard 35% | 7 | 17–36 |
| `oculoth` | Oculoth / โอคูลอธ — floating rock eye | 5 | 250 | 32 | 7 | 1.8 s | 40 / 26 | 5–10 | Oculoth Lens 30% | 5 | 30–46 |

All monsters: 8% chance of **Gadolinium Ore**. Digging finds shards and full ore of cerium, lanthanum and gadolinium (`AI-DROID.md`). Respawn 8–15 s after death at a random point in their zone.

**Skill (v27a):** once it fights, each kind uses one skill with a red circle: Lumite Pounce, Crawlix Shell Spin, Oculoth Piercing Gaze. Numbers: `COMBAT-FORMULAS.md` §9.

Behavior: wander near home → when hit, become aggressive, chase at 1.6× speed and attack in melee → give up beyond 14 tiles and return home. Out-of-combat monsters regenerate 5% HP/s.

## 4. Combat

Live combat rules are in `COMBAT-FORMULAS.md`. The v1 prototype numbers that used to sit here were removed so there is only one source of truth. Monster stats are in this file and `FIELD-02.md` / `FIELD-03.md`.

## 5. Idle

Rules, offline rewards and the VIP split live in `IDLE.md`. The v1 idle loop and offline formula were removed.

## 6. Save

Save keys are listed in `ACCOUNTS.md` §4 (guest save `reo.gameState.v2`; accounts use `reo.save.<id>.v2`). Autosave runs every 5 s and on map change, level up, quest progress, idle toggle, tab hide and page close.

## Open questions

1. Death penalty (EXP loss?) for later maps.
2. Final balance of EXP and kill speed — the prototype is tuned fast for testing.
3. Should idle be allowed in town at all, or only in fields?
4. Offline reward efficiency and cap.
