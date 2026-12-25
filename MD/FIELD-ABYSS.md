# Abyssal Trench — นครใต้ก้นทะเล

> Part of the REO docs (v28a). Sub-title: **The Drowned City / นครใต้ก้นทะเล**. Lv **36–40**, recommended CP **5,000**. Map key `abyss`. Past the ancient faults the sea floor opens, and a drowned city still stands in the dark. The mud of its avenues is rich in the heavy rare earths, and its guards never left their posts.
> TH: เลยรอยเลื่อนโบราณไป พื้นทะเลเปิดออก เผยนครที่จมน้ำซึ่งยังตั้งอยู่ในความมืด โคลนบนถนนของเมืองเต็มไปด้วยแร่หายากกลุ่มหนัก และเหล่าผู้เฝ้ายามไม่เคยทิ้งหน้าที่

## 1. Entry rules
| Rule | Value |
|---|---|
| Gate | Path to the Geosyncline, west portal, design tile (2, 27) |
| Requirement | Base Lv **35+** AND Combat Power **4,500+** (`GATE.abyss`), checked at the portal and for World Map teleport |
| If not met | Pushed back beside the portal with the usual toast (`gate_block`) |
| Warning sign | "Monster Lv.35+" beside the portal, placed from the portal's `lv` (`gateSign`) |

## 2. Travel
| Portal | Design tile | Goes to |
|---|---|---|
| East portal | (46, 27) | Path to the Geosyncline |

Arrival follows the portal rule in `FIELD-01.md`. No monster spawns within 7 tiles of a portal, and monsters ignore the player for 3 s after a map change.

## 3. Look
98 × 98 tiles (49-grid design × 2). Deep-blue sea floor with pale old roads, blue and violet mushrooms, broken columns that glow cyan, steles and torches. **Rifts** (blocked) open only at the roads; 6 pools. Palette: `FPAL.abyss`; the Origami look has its own palette (`O.FP.abyss`). Music: `abyss` (`AUDIO.md`).

## 4. Monsters
The three kinds have their own paintings and movements since v28k: an anglerfish (Deepling), a diver with a harpoon bow (Drowned Archer) and a giant crab (Trench Sentinel). See `MONSTER-ART.md`. Counts include one pack per kind (6 / 5 / 4 members); 2 Elites per kind come on top (rules in `FIELD-02.md`).

| ID | Name (EN / TH) | Lv | Element | HP | ATK | Hard DEF | Soft DEF | MDEF | HIT | FLEE | Base / Job EXP | Bytes | Count | Area | Aggro | Attack | Skills |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `deepling` | Deepling / ดีปลิง | 36 | Water | 5,400 | 160 | 10% | 40 | 22% | 132 | 58 | 211 / 135 | 36–72 | 30 | north | 6.5 | melee, every 1.4 s | abyssburst |
| `drownbow` | Drowned Archer / ดราวน์ อาร์เชอร์ | 38 | Water | 6,400 | 185 | 16% | 46 | 20% | 138 | 56 | 275 / 176 | 38–76 | 26 | middle | 7 | **ranged 6 tiles**, every 1.6 s | tidevolley |
| `trenchsentinel` | Trench Sentinel / เทรนช์ เซนทิเนล | 40 | Water | 7,800 | 215 | 26% | 52 | 28% | 144 | 36 | 405 / 259 | 40–80 | 19 | south | 5.5 | melee, every 1.9 s | trenchwave, pressure |

### Monster skills
Red circle rules as in `FIELD-GEOSYNCLINE.md`. "Magic" ignores armor and uses MDEF.
| Skill (EN / TH) | Used by | Circle | Wind-up | Damage | Cooldown | Range | Effect |
|---|---|---|---|---|---|---|---|
| Abyss Burst / ระเบิดก้นเหว | Deepling | on the player, r 1.8 | 0.8 s | ATK ×1.3 | 4.5–7 s | 7 | Soaked 3 s |
| Tide Volley / ห่าธนูสายน้ำ | Drowned Archer | on the player, r 2.2 | 1.0 s | ATK ×1.5 | 6–9 s | 8 | — |
| Trench Wave / คลื่นร่องลึก | Trench Sentinel | on the player, r 2.8 | 1.2 s | ATK ×1.8 | 8–11 s | 8 | Soaked 4 s |
| Crushing Pressure / แรงดันบดขยี้ | Trench Sentinel | around itself, r 4.2 | 1.4 s | ATK ×1.7 | 10–14 s | 4.2 | — |

## 5. Drops
| Monster | Drops (chance, amount) | Refine Ore |
|---|---|---|
| Deepling | Abyssal Ember 40% ×1–2 · Ytterbium Shard 30% (Elite: Ytterbium Ore 16%) · Greater Blue Potion 8% | 9% |
| Drowned Archer | Drowned Bowstring 38% ×1–2 · Dysprosium Shard 25% (Elite: Dysprosium Ore 12.8%) · Frost Bloom 9% | 9% |
| Trench Sentinel | Trench Rune 34% ×1–2 · Holmium Shard 25% (Elite: Holmium Ore 14.4%) · Aether Dew 7% · Super Red Potion 3% | 10% |

Gear drops use the standard rules (`ITEMS.md` §4). **Digging (provisional, `AI-DROID.md`):** shard / full ore: Dysprosium 2.5% / 0.25% · Erbium 2.5% / 0.25% · Ytterbium 2.5% / 0.25% · Holmium 1.5% / 0.15% · Thulium 1% / 0.1% · Lutetium 0.5% / 0.05% · Gadolinium 10% / 7% · Refine Ore 1.2%.

### New items
| ID | EN / TH | Sell | Source |
|---|---|---|---|
| `mat_abyssember` | Abyssal Ember / ถ่านไฟก้นเหว | 42 Bytes | Deepling |
| `mat_drownstring` | Drowned Bowstring / สายธนูจมน้ำ | 48 Bytes | Drowned Archer |
| `mat_trenchrune` | Trench Rune / รูนร่องลึก | 55 Bytes | Trench Sentinel |

## 6. Quests
One daily hunt per kind (15 kills) and an Elite hunt (3 Elites, 1 Token): `QUESTS.md`.

## Open questions
1. Boss for this map (none yet).
2. The CP gate is low compared with the CP players really have at this level (`CORE-LOOP.md` §3).
