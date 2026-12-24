# Archetype Prototypes (C1 baseline)

> Part of the REO docs. Formulas: `COMBAT-FORMULAS.md`. Test evidence: `tests/COMBAT-TEST-REPORT.md`.
> These are **baseline prototypes per archetype**, not the final 16 classes. Class names inside each archetype stay as in `JOBS.md`.
> All skills are prototyped at **skill Lv 5**. Range is in tiles.

| Archetype | Type | Range | Identity mechanic | Primary stats | Plays like |
|---|---|---|---|---|---|
| Fighter | MELEE | 1–3 (1.8) | **Shield & Log**: pull a pack, smash it with Timber!!, collect logs and hurl them with Logging | STR > VIT ≈ AGI > DEX | Tank / bruiser: highest effective HP, solid damage |
| Ranger | RANGED | 1–9 | **Byte arrows** (No Arrow) + split / push shots | DEX > AGI > LUK | Safest damage dealer: kills before monsters arrive |
| Spellcaster | MAGIC | 1–7 | **Cast times + elemental weakness**, spells never miss | INT > DEX > VIT | Burst and area damage, must read monster elements |
| Supporter | SUPPORT | 1.8 (Collapse / no Edict) or 1–9 (Radiance); heal / buffs 7 × 7 | **Edicts & blessings**: one Edict sets the basic attack; Heal, Accelerator and Star Bless reach the party in 7 × 7; Cloud Flare rains holy beams | INT > VIT > DEX | Area damage + sustain; party glue |

---

**v27a, every class:** a 3-step basic chain with a Finisher, dodge and the Break gauge: `COMBAT-FORMULAS.md` §9.

## Fighter — Shield & Log
v22e skills from NIIQ (full tables: `SKILL-SPEC.md` §3o–3t). **v22g: the prototype skills (Power Strike, Whirlwind Cleave, Crushing Blow, War Cry, Iron Body) and Momentum are removed**; old saves get those skill points back and their hotbar slots clear. **v22h: Forbear is replaced by Logging** (Momentum's idea moved onto Timber!!).

| Passive | Effect |
|---|---|
| Weapons Mastery (Lv 1–10, v22e) | ATK +4 per level with a knife or sword (every Fighter weapon for now). Was Weapon Mastery: +20 ATK, +5 HIT, one level |
| Shield Mastery (Lv 1–10, v22e) | While a shield is worn: STR and VIT +Lv, DEF +2% × Lv, attack speed −2% × Lv |

| Active | Effect | SP | Needs |
|---|---|---|---|
| Timber!! (Lv 1–10) | 130–400% ATK on one enemy, HIT +5–50, 70% ATK on the others in 3 × 3 round it, 20% Stun 3 s, no crit; each hit adds a log. No cast, GD 0.5 s, CD 1.5 s | 8 (Lv 1–5) / 15 | – |
| Gaslighting (Lv 1–10) | Ground 5 × 5 at the target: non-boss monsters are dragged together and turn on the Fighter, soft DEF −10–55%, their ATK +5–32%, 5 s (Lv 1–5) / 10 s. GD 0.3 s, CD 6 s | 4–13 | – |
| Logging (Lv 1–10, v27a) | Hurls every log collected with Timber!! (up to 2–5): logs × (30–180%) ATK on a 5 × 5 square, no crit (Lv 10: 5 × 180% = 900%). Logs last 20 s after the last one. No cast, GD 0.5 s, CD 2 s | 10–16 | Timber!! 3 |

## Ranger — Byte arrows
Range 9 tiles, 10–12 with Ranger Mastery (v22d). Every arrow is a Byte arrow once No Arrow is learned (costs Bytes per shot). v21f adds five skills from NIIQ (full tables: `SKILL-SPEC.md` §3i–3n); the four that are not No Arrow need it first. **v22b: the prototype skills (Double Strafe, Arrow Shower, Piercing Shot, Evasive Leap, Eagle Eye, Steady Aim) are removed**, and with them the distance bonus (+2% per tile beyond 3), the +3 range (now 9 instead of 12), +10 HIT, +5% crit and the escape leap.

| New skill | Effect | SP | Needs |
|---|---|---|---|
| No Arrow (passive, Lv 1–5) | Shoot Byte arrows: every arrow shot costs 20 / 16 / 12 / 8 / 4 Bytes (v22d). Not enough Bytes = no shot | – | – |
| Ranger Mastery (passive, Lv 1–10) | DEX +Lv, HIT +Lv, AGI +Lv; range +1 at Lv 1, 6, 10 (range 9 → 12 at Lv 10) | – | No Arrow 1 |
| Focusing (Self Cast, Lv 1–10) | Burst: DEX and AGI +6–24% for 5.5–10 s, every Aim Strike splits. CD 25 s | 16–25 | No Arrow 3 |
| Aim Strike (Lv 1–10) | 1 arrow of 100–200% ATK in total; 20–38% chance to split into 2–3 arrows (0.1 s apart) that share it; each splashes 50% of its share on a 3 × 3 area; crit chance ×0.5; leaves a Mark (max 5). No cast, GD 0.5 s, CD 1.5 s | 10 | No Arrow 5 |
| Aiming Shower (Lv 1–10) | 1 arrow of 160–250% ATK, +35% per Mark on the target (spent), pushes it 2 tiles back (bosses too); into a wall = +100% ATK; no crit. No cast, GD 0.3 s, CD 3 s | 20 | No Arrow 5 |

Points: the five skills cost 45 points at max; a C1 Ranger has 49.

## Spellcaster — Casting + elements
Spells go off **at once**: since v23c there is no cast time (VCT / FCT) and no Global Delay on any Spellcaster skill, only each skill's own cooldown. Spells **never miss**. One spell per element, so the caster can always hit a weakness:

| Monster element | Weak to | Spell |
|---|---|---|
| Water (Lumite, Cryoculus) | Wind | Lightning Spear (5 × 5 area) |
| Earth (Crawlix, Shardback) | Fire | Fire Bolt |
| Wind (Nebulite) | Earth | Petrifaction (7 × 7 around the caster) |
| Fire (Oculoth) | Water | Freezer |

| Active (Lv 1–5) | Effect | SP | Cooldown | Gap |
|---|---|---|---|---|
| Fire Bolt | Fire, 1 enemy: 1 / 3 / 5 / 7 / 10 fireballs of 120 / 130 / 140 / 150 / 160% MATK (120 / 390 / 700 / 1,050 / 1,600% in total); every fireball splashes 70% MATK on 5 × 5; Burning 30–70%; every fireball always falls; Overload ×0.5 | 12 / 17 / 22 / 27 / 32 | 2 s | 0 / 0.4 / 0.3 / 0.2 / 0.1 s |
| Freezer (was Frost Nova) | Water, Self Cast, 5 × 5 around the caster: 1–5 waves, 110 / 230 / 350 / 470 / 600% MATK in total; Freeze 35–75% (Wind +50% on it) | 25 | 1 s | 0.3 s |
| Lightning Spear | Wind, ground magic on a 5 × 5 area: 2 / 4 / 6 / 8 / 10 spears of 120 / 240 / 360 / 480 / 600% MATK **each**, each spear hits every enemy inside; Overload ×0.5 | 30 / 34 / 38 / 42 / 46 | 3 s | 0.1 s |
| Petrifaction (was Stone Spike) | Earth, Self Cast, 7 × 7 around the caster: 1–5 waves, 110 / 230 / 350 / 470 / 600% MATK in total; Petrifaction 30–75% (Fire +50% on it) | 25 / 27 / 28 / 32 / 35 | 1.5 s | 0 / 0.1 s (Lv 2+) |
| Overload Energy (buff; needs Elemental Attunement Lv 5) | +Lv% Overload Rate to self and party within a 13 × 13 area; lasts 20 / 40 / 60 / 80 / 100 s | 50 / 65 / 80 / 95 / 110 | 20 / 40 / 60 / 80 / 100 s | – |

| Passive | Effect |
|---|---|
| Mana Flow (Lv 1–10) | Lv N: Max SP +N%, SP regen +(8 + 2N)%, skill SP cost −N%. Lv 10: +12% / +30% / −12% |
| Elemental Attunement (Lv 1–5) | MATK +2% per level (+10% at Lv 5) and weakness bonus +5% per level: 150% → 155 / 160 / 165 / 170 / 175% |

**Reactions (v27a):** Wind on Freeze = Shatter, Fire on Petrifaction = Magma Burst, Water on Burning = Steam Burst: an extra 5 × 5 hit, once per status (`COMBAT-FORMULAS.md` §9).

Full per-level tables: `SKILL-SPEC.md` §3–3g.

Basic attack: Arcane Bolt, 70% MATK neutral, 7 tiles.

All five Spellcaster actives have Lv 1–5 and follow `SKILL-SPEC.md` §3, §3d–3h (v20.18). Freeze and Petrifaction stop the monster and open a weakness (§3h). MATK includes a flat `weaponMATK` from the staff (`COMBAT-FORMULAS.md` §1).

## Supporter — Edicts & Blessings
v22i skills from NIIQ (full tables: `SKILL-SPEC.md` §3v–3ab). **Holy Light, Blessing, Sanctuary, Divine Grace and Guardian Aura are removed** (and with them the overheal Grace shield); old saves get those skill points back and their hotbar slots clear.

| Passive (Lv 1) | Effect |
|---|---|
| Edict of Collapse | Basic attack = melee physical hit (1.8 tiles) whose ATK is the **MATK roll**; attack speed +50%. Not with Radiance |
| Edict of Radiance | Basic attack = **Radiance**, 100% MATK Holy magic from up to 9 tiles. Not with Collapse |

Only one Edict can be learned (the Skills Tree locks the other one). Without an Edict the Supporter swings the mace: a normal melee physical hit (ATK), 1.8 tiles.

| Active | Lv | Effect | SP | Cast / GD / CD | Needs |
|---|---|---|---|---|---|
| Heal | 1–10 | Self Cast, self + party in 7 × 7; Recovery Effect +Lv% | 10 + 3 × Lv | 0 / 0 / 1 s | – |
| Teleport | 1–2 | Lv 1 random spot on this map, Lv 2 the safe area of the nearest town | 10 × Lv | 0 / 0 / 0 | Heal 2 |
| Cloud Flare | 1–5 | Ground 5 × 5, Lv beams × (110 + 10 × Lv)% MATK Holy, each beam hits the whole square, Overload Rate ×1. Spends the Halos left by basic hits (max 5): +20% damage and 1.5% Max HP heal each | 18 + 2 × Lv | VCT 0.4 / 0.5 s / 1.5 s | Heal 2 |
| Accelerator | 1–10 | Self + party 7 × 7: walk speed +25%, AGI +(2 + Lv), attack speed +Lv%, 40 + 20 × Lv s | 15 + 3 × Lv | FCT 0.2 + VCT 0.5 / 0.4 s / 0 | Heal 5 |
| Star Bless | 1–10 | Self + party 7 × 7: All Stats +Lv, HIT +2 × Lv, 40 + 20 × Lv s | 24 + 4 × Lv | FCT 0.2 + VCT 0.5 / 0.4 s / 0 | Accelerator 5 |

Party members are simulated (no combat stats yet), so on them Heal and the buffs are only shown.

---

## Prototype gear (stand-in until items exist)
Weapon ATK grows with Base Lv to stand in for gear upgrades.

| Archetype | Weapon ATK | Growth / Lv | Armor DEF | MATK bonus | Base attack delay |
|---|---|---|---|---|---|
| Beginner | 17 | +1.0 | 5% | — | 1.00 s |
| Fighter | 40 | +2.2 | 20% | — | 0.95 s |
| Ranger | 34 (bow, DEX-based) | +2.2 | 10% | — | 1.00 s |
| Spellcaster | 12 | +1.0 | 5% | +20% | 1.30 s |
| Supporter | 25 | +1.5 | 12% | +10% | 1.10 s |

HP / SP: `baseHP = 300 + hpLv × (Lv−1)`, `baseSP = 80 + spLv × (Lv−1)`. hpLv: Beginner 30, Fighter 55, Ranger 38, Spellcaster 30, Supporter 42. spLv: 5 / 5 / 6 / 11 / 9.

## Auto stat build (default on)
Stat points follow iRO (48 at creation, `floor(lv/5)+3` per level, raise cost `floor((x−1)/10)+2`). Auto-assign spends them by weight:

| Archetype | STR | AGI | VIT | INT | DEX | LUK |
|---|---|---|---|---|---|---|
| Fighter | 5 | 3 | 3 | – | 2 | – |
| Ranger | – | 4 | 1 | – | 6 | 2 |
| Spellcaster | – | – | 2 | 6 | 4 | – |
| Supporter | – | – | 4 | 5 | 3 | – |

Players can switch auto-assign off and spend points by hand in the Character window.

## Prototype-only behavior
- **v5.1:** no more free switching. A Beginner picks **one** archetype, permanently, through the Archetype Trial (Job Lv 10 → 1 Elite → choose). See `JOBS.md` §4.
- Settings has one **test shortcut** for checking the flow quickly: set Job Lv 10. Remove it before release. (The old "+10 Elite kills" shortcut was removed in v20.7.)
- Recommended CP: Field 01 **150**, Field 02 **450**.

## Known gaps / next balancing pass
1. **Melee travel time:** in live play on Field 01 (Lv 12, 25 s idle), Ranger killed 21 vs Fighter 11. The simulator places melee 2.2 tiles from each target, but real maps make Fighters walk further between targets. Next pass: add travel distance to the simulator, then consider +10–15% Fighter movement speed or a gap-closer.
2. **Low levels:** before Lv ~8, Spellcaster and Supporter are weak (few INT points). This matches the design (C1 starts at Lv 10) but feels bad if you switch class at Lv 1 in the test picker.
3. Supporter Heal and buffs reach party members in 7 × 7, but those members are simulated, so only the effect is shown on them.
4. Monster elements and DEF/MDEF/FLEE values are first-pass (`COMBAT-FORMULAS.md` §5).
