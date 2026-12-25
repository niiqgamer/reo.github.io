# Magnetic Highlands — สันเขาหินแม่เหล็ก

> Part of the REO docs (v28a). Sub-title: **Lodestone Ridge / สันเขาหินแม่เหล็ก**. Lv **21–25**, recommended CP **1,600**. Map key `highland`. A bare ridge of lodestone where compasses spin and loose iron flies. Neodymium and dysprosium make the ground pull at every blade. From here on, all monsters attack on sight.
> TH: สันเขาหินแม่เหล็กที่เข็มทิศหมุนคว้างและเศษเหล็กลอยได้ นีโอดิเมียมกับดิสโพรเซียมในดินดูดอาวุธทุกเล่ม ตั้งแต่แมพนี้ไปมอนสเตอร์ทุกตัวโจมตีทันทีที่เห็น

## 1. Entry rules
| Rule | Value |
|---|---|
| Gate | Phosphor Mire, north portal, design tile (29, 2) |
| Requirement | Base Lv **20+** AND Combat Power **1,600+** (`GATE.highland`), checked at the portal and for World Map teleport |
| If not met | Pushed back beside the portal with the usual toast (`gate_block`) |
| Warning sign | "Monster Lv.20+" beside the portal, placed from the portal's `lv` (`gateSign`) |

## 2. Travel
| Portal | Design tile | Goes to |
|---|---|---|
| South portal | (25, 46) | Phosphor Mire |

Arrival follows the portal rule in `FIELD-01.md`. No monster spawns within 7 tiles of a portal, and monsters ignore the player for 3 s after a map change.

## 3. Look
98 × 98 tiles (49-grid design × 2). Slate-blue rock with ochre roads, blue-grey trees, violet crystals and **magnetic steles**. **Rifts** (blocked) cut the slopes and open only where a road crosses; 4 pools. Palette: `FPAL.highland`; the Origami look has its own palette (`O.FP.highland`). Music: `highland` (`AUDIO.md`).

## 4. Monsters
The three kinds have their own paintings and movements since v28k: a wind wolf (Gale Hound), a magnet-horned bull (Lodeback) and a storm spirit (Stormwraith). See `MONSTER-ART.md`. Counts include one pack per kind (6 / 5 / 4 members); 2 Elites per kind come on top (rules in `FIELD-02.md`).

| ID | Name (EN / TH) | Lv | Element | HP | ATK | Hard DEF | Soft DEF | MDEF | HIT | FLEE | Base / Job EXP | Bytes | Count | Area | Aggro | Attack | Skills |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `galehound` | Gale Hound / เกลฮาวนด์ | 21 | Wind | 1,550 | 70 | 10% | 18 | 10% | 84 | 42 | 66 / 42 | 21–42 | 30 | south | 5 | melee, every 1.3 s | galepounce |
| `lodeback` | Lodeback / โหลดแบ็ค | 23 | Earth | 1,850 | 76 | 28% | 21 | 8% | 87 | 30 | 92 / 59 | 23–46 | 26 | middle | 4.5 | melee, every 1.6 s | magpulse |
| `stormwraith` | Stormwraith / สตอร์มเรธ | 25 | Wind | 1,950 | 78 | 8% | 17 | 26% | 90 | 44 | 126 / 80 | 25–50 | 19 | north | 5.5 | melee, every 1.7 s | stormcall |

### Monster skills
Red circle rules as in `FIELD-GEOSYNCLINE.md`. "Magic" ignores armor and uses MDEF.
| Skill (EN / TH) | Used by | Circle | Wind-up | Damage | Cooldown | Range | Effect |
|---|---|---|---|---|---|---|---|
| Gale Pounce / กระโจนพายุ | Gale Hound | on the player, r 1.6 | 0.8 s | ATK ×1.4 | 5–8 s | 6 | — |
| Magnet Pulse / คลื่นแม่เหล็ก | Lodeback | around itself, r 3.0 | 1.2 s | ATK ×1.6 | 7–10 s | 3.2 | — |
| Storm Call / เรียกสายฟ้า | Stormwraith | on the player, r 2.2 | 1.1 s | ATK ×1.6 | 7–10 s | 8 | — |

## 5. Drops
| Monster | Drops (chance, amount) | Refine Ore |
|---|---|---|
| Gale Hound | Gale Fang 40% ×1–2 · Lanthanum Shard 25% (Elite: Lanthanum Ore 12.8%) · Greater Red Potion 5% | 6% |
| Lodeback | Lodestone Plate 36% ×1–2 · Neodymium Shard 8% (Elite: Neodymium Ore 4%) · Ember Root 8% | 6% |
| Stormwraith | Storm Veil 34% ×1–2 · Dysprosium Shard 8% (Elite: Dysprosium Ore 4%) · Greater Blue Potion 6% | 7% |

Gear drops use the standard rules (`ITEMS.md` §4). **Digging (provisional, `AI-DROID.md`):** shard / full ore: Praseodymium 3% / 0.3% · Neodymium 2.5% / 0.25% · Dysprosium 1.5% / 0.15% · Terbium 0.8% / 0.1% · Gadolinium 10% / 7% · Refine Ore 0.9%.

### New items
| ID | EN / TH | Sell | Source |
|---|---|---|---|
| `mat_galefang` | Gale Fang / เขี้ยวพายุ | 17 Bytes | Gale Hound |
| `mat_lodeplate` | Lodestone Plate / แผ่นหินแม่เหล็ก | 19 Bytes | Lodeback |
| `mat_stormveil` | Storm Veil / ผ้าคลุมพายุ | 21 Bytes | Stormwraith |

## 6. Quests
One daily hunt per kind (15 kills) and an Elite hunt (3 Elites, 1 Token): `QUESTS.md`.

## Open questions
1. Boss for this map (none yet).
2. The CP gate is low compared with the CP players really have at this level (`CORE-LOOP.md` §3).
