# Phosphor Mire — บึงเรืองแสง

> Part of the REO docs (v28a). Sub-title: **Glowing Wetland / บึงเรืองแสง**. Lv **16–20**, recommended CP **1,300**. Map key `mire`. A bog that never gets dark. Europium and terbium seep up through the mud and turn every pool into cold red and green light. The jellies and shells here drank that light for ages, and only the great eyes in the north strike first.
> TH: บึงที่ไม่เคยมืด ยูโรเพียมกับเทอร์เบียมซึมขึ้นมาจากโคลนจนทุกแอ่งน้ำเรืองแสงแดงและเขียว สัตว์ที่นี่ดื่มแสงนั้นมานานแสนนาน มีเพียงดวงตายักษ์ทางเหนือที่โจมตีก่อน

## 1. Entry rules
| Rule | Value |
|---|---|
| Gate | Field 03, east portal, design tile (46, 33) |
| Requirement | Base Lv **15+** AND Combat Power **1,200+** (`GATE.mire`), checked at the portal and for World Map teleport |
| If not met | Pushed back beside the portal with the usual toast (`gate_block`) |
| Warning sign | "Monster Lv.15+" beside the portal, placed from the portal's `lv` (`gateSign`) |

## 2. Travel
| Portal | Design tile | Goes to |
|---|---|---|
| West portal | (2, 28) | Field 03 |
| North portal | (29, 2) | Magnetic Highlands (Lv 20+ and CP 1,600+) |

Arrival follows the portal rule in `FIELD-01.md`. No monster spawns within 7 tiles of a portal, and monsters ignore the player for 3 s after a map change.

## 3. Look
98 × 98 tiles (49-grid design × 2). Dark green bog grass, giant red and green mushrooms, pink flowers and **10 glowing pools** (blocked). No cracks, no arena. The two roads cross in the middle. Palette: `FPAL.mire`; the Origami look has its own palette (`O.FP.mire`). Music: `mire` (`AUDIO.md`).

## 4. Monsters
The three kinds have their own paintings and movements since v28k: a glowing toadstool (Mirelite), a mossy snail (Bogback) and an eye-winged moth (Phosphoculus). See `MONSTER-ART.md`. Counts include one pack per kind (6 / 5 / 4 members); 2 Elites per kind come on top (rules in `FIELD-02.md`).

| ID | Name (EN / TH) | Lv | Element | HP | ATK | Hard DEF | Soft DEF | MDEF | HIT | FLEE | Base / Job EXP | Bytes | Count | Area | Aggro | Attack | Skills |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `mirelite` | Mirelite / ไมร์ไลต์ | 16 | Water | 1,050 | 62 | 8% | 14 | 20% | 72 | 36 | 47 / 30 | 16–32 | 33 | west | passive | melee, every 1.5 s | sporepop |
| `bogback` | Bogback / บ็อกแบ็ค | 18 | Earth | 1,300 | 68 | 26% | 17 | 8% | 77 | 30 | 59 / 38 | 18–36 | 26 | south | passive | melee, every 1.5 s | bogspin |
| `phosphoculus` | Phosphoculus / ฟอสฟอคูลัส | 20 | Wind | 1,600 | 74 | 12% | 18 | 34% | 82 | 30 | 83 / 53 | 20–40 | 19 | north-east | 4 | melee, every 1.7 s | phosflare |

### Monster skills
Red circle rules as in `FIELD-GEOSYNCLINE.md`. "Magic" ignores armor and uses MDEF.
| Skill (EN / TH) | Used by | Circle | Wind-up | Damage | Cooldown | Range | Effect |
|---|---|---|---|---|---|---|---|
| Spore Burst / สปอร์ระเบิด | Mirelite | on the player, r 1.6 | 1.0 s | ATK ×1.9 | 6–9 s | 6 | — |
| Mud Spin / หมุนโคลน | Bogback | around itself, r 2.4 | 1.2 s | ATK ×1.9 | 7–10 s | 2.6 | Soaked 3 s |
| Phosphor Flare / แสงฟอสเฟอร์ | Phosphoculus | on the player, r 1.9 | 1.1 s | ATK ×1.8 | 7–10 s | 8 | — |

## 5. Drops
| Monster | Drops (chance, amount) | Refine Ore |
|---|---|---|
| Mirelite | Phosphor Gel 40% ×1–2 · Cerium Shard 25% (Elite: Cerium Ore 12.8%) · Glowmoss Herb 8% | 5% |
| Bogback | Bog Plate 36% ×1–2 · Praseodymium Shard 15% (Elite: Praseodymium Ore 8%) · Sage Leaf 7% | 6% |
| Phosphoculus | Phosphor Lens 32% ×1–2 · Europium Shard 6% (Elite: Europium Ore 3.2%) · Greater Red Potion 5% | 7% |

Gear drops use the standard rules (`ITEMS.md` §4). **Digging (provisional, `AI-DROID.md`):** shard / full ore: Cerium 5% / 0.5% · Praseodymium 3% / 0.3% · Europium 1.5% / 0.15% · Terbium 0.8% / 0.1% · Gadolinium 10% / 7% · Refine Ore 0.9%.

### New items
| ID | EN / TH | Sell | Source |
|---|---|---|---|
| `mat_phosgel` | Phosphor Gel / เจลฟอสเฟอร์ | 14 Bytes | Mirelite |
| `mat_bogshell` | Bog Plate / แผ่นเกราะบึง | 16 Bytes | Bogback |
| `mat_phoslens` | Phosphor Lens / เลนส์ฟอสเฟอร์ | 18 Bytes | Phosphoculus |

## 6. Quests
One daily hunt per kind (15 kills) and an Elite hunt (3 Elites, 1 Token): `QUESTS.md`.

## Open questions
1. Boss for this map (none yet).
2. The CP gate is low compared with the CP players really have at this level (`CORE-LOOP.md` §3).
