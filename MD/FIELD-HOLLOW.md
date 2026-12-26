# Promethium Hollow — ใจกลางแร่แรร์เอิร์ธ

> Part of the REO docs (v28a). Sub-title: **Heart of the Rare Earths / ใจกลางแร่แรร์เอิร์ธ**. Lv **46–50**, recommended CP **12,000**. Map key `hollow`. The place every vein leads to. Promethium, the element that hardly exists anywhere else, lights this hall from the inside. All that lives here is half crystal and half decay. This is the last hunting ground before Lv 50.
> TH: จุดที่สายแร่ทุกเส้นมาบรรจบกัน โพรมีเทียม ธาตุที่แทบไม่มีอยู่ที่ไหนอีก ส่องแสงโถงนี้จากข้างใน ทุกชีวิตที่นี่เป็นคริสตัลครึ่งหนึ่งและสลายตัวอีกครึ่งหนึ่ง นี่คือลานล่าสุดท้ายก่อน Lv 50

## 1. Entry rules
| Rule | Value |
|---|---|
| Gate | Ashfall Ruins, east portal, design tile (46, 16) |
| Requirement | Base Lv **45+** AND Combat Power **8,000+** (`GATE.hollow`), checked at the portal and for World Map teleport |
| If not met | Pushed back beside the portal with the usual toast (`gate_block`) |
| Warning sign | "Monster Lv.45+" beside the portal, placed from the portal's `lv` (`gateSign`) |

## 2. Travel
| Portal | Design tile | Goes to |
|---|---|---|
| West portal | (2, 28) | Ashfall Ruins |

Arrival follows the portal rule in `FIELD-01.md`. No monster spawns within 7 tiles of a portal, and monsters ignore the player for 3 s after a map change.

## 3. Look
98 × 98 tiles (49-grid design × 2). Black-violet cavern with violet roads, green and violet crystals, glowing mushrooms and many **rare earth veins** (blocked). **Rifts** open only at the roads; 5 green pools. World map kind: dungeon (red portal). Palette: `FPAL.hollow`; the Origami look has its own palette (`O.FP.hollow`). Music: `hollow` (`AUDIO.md`).

## 4. Monsters
The three kinds have their own paintings and movements since v28k: a scorpion (Isocrawler), an hourglass sorcerer (Half-Life Magus) and a crystal ape (Promethium Colossus). See `MONSTER-ART.md`. Counts include one pack per kind (6 / 6 / 5 members); 2 Elites per kind come on top (rules in `FIELD-02.md`).

| ID | Name (EN / TH) | Lv | Element | HP | ATK | Hard DEF | Soft DEF | MDEF | HIT | FLEE | Base / Job EXP | Bytes | Count | Area | Aggro | Attack | Skills |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `isocrawler` | Isocrawler / ไอโซครอว์เลอร์ | 46 | Earth | 17,500 | 440 | 24% | 80 | 16% | 180 | 60 | 504 / 323 | 46–92 | 36 | north | 6.5 | melee, every 1.5 s | isoburst |
| `halfmagus` | Half-Life Magus / ฮาล์ฟไลฟ์ เมกัส | 48 | Wind | 20,500 | 470 | 20% | 84 | 36% | 186 | 50 | 665 / 426 | 48–96 | 30 | middle | 6.5 | **magic, ranged 6 tiles**, every 2 s | decayray, halflife |
| `promcolossus` | Promethium Colossus / โพรมีเทียม โคลอสซัส | 50 | Earth | 26,000 | 520 | 30% | 90 | 22% | 192 | 34 | 988 / 633 | 50–100 | 23 | south | 5.5 | melee, every 2.2 s | gammaslam, crystalrain |

### Monster skills
Red circle rules as in `FIELD-GEOSYNCLINE.md`. "Magic" ignores armor and uses MDEF.
| Skill (EN / TH) | Used by | Circle | Wind-up | Damage | Cooldown | Range | Effect |
|---|---|---|---|---|---|---|---|
| Isotope Burst / ไอโซโทประเบิด | Isocrawler | on the player, r 2.0 | 0.8 s | ATK ×1.4 | 5–8 s | 7 | — |
| Decay Ray / ลำแสงสลายตัว | Half-Life Magus | on the player, r 2.6 | 1.1 s | ATK ×1.8 (magic) | 7–10 s | 9 | Burning 5 s |
| Half-Life Nova / โนวาครึ่งชีวิต | Half-Life Magus | around itself, r 4.4 | 1.4 s | ATK ×2.0 (magic) | 11–15 s | 4.4 | — |
| Gamma Slam / ทุบแกมมา | Promethium Colossus | around itself, r 4.2 | 1.4 s | ATK ×2.0 | 9–12 s | 4.2 | — |
| Crystal Rain / ฝนคริสตัล | Promethium Colossus | on the player, r 3.0 | 1.4 s | ATK ×2.2 | 9–12 s | 9 | — |

## 5. Drops
| Monster | Drops (chance, amount) | Refine Ore |
|---|---|---|
| Isocrawler | Isotope Shell 40% ×1–2 · Erbium Shard 40% (Elite: Erbium Ore 25.6%) · Greater Red Potion 8% | 10% |
| Half-Life Magus | Half-Life Glyph 36% ×1–2 · Terbium Shard 35% (Elite: Terbium Ore 20.8%) · Super Blue Potion 5% | 11% |
| Promethium Colossus | Gamma Core 34% ×1–2 · Promethium Shard 5% (Elite: Promethium Ore 3.2%) · Lutetium Shard 15% (Elite: Lutetium Ore 8%) · Super Red Potion 5% | 12% |

Gear drops use the standard rules (`ITEMS.md` §4). **Digging (provisional, `AI-DROID.md`):** shard / full ore: Promethium 1.5% / 0.15% · Europium 2.5% / 0.25% · Samarium 2.5% / 0.25% · Terbium 2.5% / 0.25% · Holmium 2.5% / 0.25% · Thulium 2.5% / 0.25% · Lutetium 2.5% / 0.25% · Gadolinium 10% / 7% · Refine Ore 1.4%.

### New items
| ID | EN / TH | Sell | Source |
|---|---|---|---|
| `mat_isoshell` | Isotope Shell / เปลือกไอโซโทป | 100 Bytes | Isocrawler |
| `mat_halfglyph` | Half-Life Glyph / อักขระครึ่งชีวิต | 115 Bytes | Half-Life Magus |
| `mat_gammacore` | Gamma Core / แกนแกมมา | 130 Bytes | Promethium Colossus |

## 6. Quests
One daily hunt per kind (15 kills) and an Elite hunt (3 Elites, 1 Token): `QUESTS.md`.

## Open questions
1. Boss for this map (none yet).
2. The CP gate is low compared with the CP players really have at this level (`CORE-LOOP.md` §3).
