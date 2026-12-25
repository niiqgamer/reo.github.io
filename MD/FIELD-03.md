# Gadolinium Field 03 — ทุ่งแกโดลิเนียม 03

> Part of the REO docs. Sub-title: **Silverfrost Basin / แอ่งน้ำแข็งเงิน**. Recommended CP **900**. Home of the first boss, **Gadolith**.

## Travel
| Portal | Tile | Goes to | You arrive |
|---|---|---|---|
| Field 02 upper portal | (19, 2) | Field 03 | next to Field 03's return portal |
| Field 03 lower portal | (26, 46) | Field 02 | next to Field 02's upper portal |
| Field 03 east portal (v28a) | (46, 33) | Phosphor Mire (Lv 15+ and CP 1,200+, "Monster Lv.15+" sign) | next to the mire's west portal (`FIELD-MIRE.md`) |

Arrival always follows the portal rule in `FIELD-01.md` (nearest walkable tile beside the matching portal). Auto-quest knows the whole chain Town → 01 → 02 → 03 → Phosphor Mire → Magnetic Highlands.

## Look
Frosted blue-silver meadow, ice-blue pools, frosted and silver-white trees, pale crystal clusters and blue mushrooms. At the top of the map is the **boss arena**: a 5.6-tile stone circle with a glowing rune circle on the ground. No normal monsters spawn inside it.

**Origami look (v26d, Settings > Graphic > Map art):** ice-blue ground sheets, white paper path, turquoise pools, pale blue trees. The boss arena is a blue pleated rosette with a white folded six-point star. Same tiles, blocks and spawns as the normal look.

## Monsters (passive until hit)

**Packs (v21c):** besides the scattered monsters, the map has 3 packs, one per kind (Glacilite ×6, Rimeback ×5, Magnoculus ×4, normal monsters, no Elites). Each pack gathers within 2.5 tiles of a centre picked at load inside that kind's zone (at least 8 tiles from portals, 14 tiles from the other packs), wanders only 3 tiles around it and respawns next to it. When one member is hit or spots you, every member within 10 tiles charges too.
Icy, stronger relatives of the Field 01–02 monsters, each with its own painting (`MONSTER-ART.md`).

| ID | Name (EN / TH) | Art family | Lv | Element | HP | ATK | Hard DEF | MDEF | Base / Job EXP | Bytes | Drop | Count | Area |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `glacilite` | Glacilite / กลาซิไลต์ | Lumite | 11 | Water | 540 | 44 | 8% | 20% | 37 / 24 | 11–22 | Glacial Gel 40% | 9 + 1 Elite | south-west |
| `rimeback` | Rimeback / ไรม์แบ็ค | Crawlix | 13 | Earth | 760 | 54 | 28% | 8% | 49 / 31 | 13–26 | Rime Plate 35% | 7 + 1 Elite | south-east |
| `magnoculus` | Magnoculus / แมกโนคูลัส | Oculoth | 15 | Wind | 1,000 | 66 | 12% | 32% | 64 / 41 | 15–30 | Magnet Lens 30% | 5 + 1 Elite | north |

**Skill (v27a):** once it fights, each kind uses one skill with a red circle: Glacilite Pounce, Rimeback Shell Spin, Magnoculus Piercing Gaze. Numbers: `COMBAT-FORMULAS.md` §9.

Elite rules are unchanged (`FIELD-02.md`): ×1.3 size, gold circle, HP ×5, ATK ×1.6, EXP ×5.

## Boss — Gadolith, the Crystal Warden (กาโดลิธ ผู้พิทักษ์คริสตัล)

| Property | Value |
|---|---|
| Level / element | **Lv 20** / Earth (weak to Fire, so Fire Bolt) |
| Stats | HP **8,000**, ATK 58, hard DEF 25%, soft DEF 12, MDEF 20%, attack every 2.6 s, speed 1.0 |
| Size | **×2.2** (Elites are ×1.3; the biggest Elite is about ×1.7) |
| Look | v27h painting (`MONSTER-ART.md`): floating ice crystal with one blue eye that follows the player, three crown crystals, four floating side shards and hanging spikes. The crystals fly apart when it strikes |
| **Aura** | Large rune circle on the ground (rotating dashed ring + hexagram + shock ring every 2.4 s) with rising motes. Ice blue when calm, **ember orange when aggro**. Bigger and busier than the Elite circle |
| Label / HP | "◆ Boss Gadolith Lv 20", wide HP bar over its head, and a **boss HP bar on the HUD** (shows within 12 tiles or while fighting) |
| Behavior | Passive until hit. Leashes at 16 tiles and heals 2%/s when it resets (normal monsters 5%/s) |
| **Crystal Slam** | Every 9–12 s while fighting it stops and marks a red circle (radius 3.4 tiles) for 1.4 s. If you are inside when it lands: ATK × 1.8 damage (armor applies). The HUD bar flashes "⚠ Crystal Slam!". Step out to avoid it |
| **Shard Rain (v27a)** | Every 6–9 s a red circle (radius 2.4) on the player for 1.2 s, ATK × 2.0 |
| Immunities | Stun and freeze (shows "Immune"). It can be **Broken** (v27a): gauge 45, held 4 s |
| Rewards | 1,385 Base EXP, 886 Job EXP, 60–100 Bytes (Lv 20 × 3–5, v24k), **Crystal Heart ×1–2**, Elite Core ×3, Gadolinium Ore ×5 |
| Respawn | 120 s (**test value**, production should be much longer) |
| Idle | Idle **never auto-targets the boss**. It is a hands-on fight. Auto-quest will target it if a quest asks for it |

### Balance (from `tests/test_combat.js`)
Simulated with auto stats and each archetype's skill AI, no potions and no kiting (the simulator does not model Crystal Slam either):

| CP | Fighter | Ranger | Spellcaster | Supporter |
|---|---|---|---|---|
| **1,100** (test value; the map recommends **900**) | 0 deaths per kill | 0.33 | 0.35 | 0 |
| 1,300 | 0 | 0.08 | 0.07 | 0 |

Field 03 normals at CP 900: 28–30 kills per 5 min with 0 deaths for every archetype (Fighter Lv 16, Ranger/Spellcaster Lv 22).

## Items (new)
| ID | EN / TH | Source |
|---|---|---|
| `mat_gel3` | Glacial Gel / เจลน้ำแข็ง | Glacilite |
| `mat_rime` | Rime Plate / แผ่นเกล็ดน้ำแข็ง | Rimeback |
| `mat_mag` | Magnet Lens / เลนส์แม่เหล็ก | Magnoculus |
| `mat_gheart` | Crystal Heart / หัวใจคริสตัล | Gadolith |
| `qi_scan` | Scandium Crystal / แร่สแกนเดียม (quest) | 20 crystals on the map during main-quest chapter 8, 2 s gather bar (v23a, `QUESTS.md`) |

## Quests here
See `QUESTS.md`: 3 hunts, an Elite hunt, a repeatable boss hunt, and main-quest chapters 7–8 (reach Field 03, gather 2 Scandium Crystals).

## Open questions
1. Boss respawn and daily limits (and whether it becomes an instance boss, see `CORE-LOOP.md`).
2. Party fights: boss HP scaling and loot sharing.
3. A second boss mechanic (adds, enrage) for later bosses.
4. What the Crystal Heart is used for (refine? card?).
