# Combat Formulas

> Part of the REO docs. Reference: iRO Wiki Classic — Stats (https://irowiki.org/classic/Stats).
> Code: `tests/combat.js` (same module the game runs). Lines marked **REO** are deliberate changes from classic.

## 1. Primary stats → substats

| Substat | Formula | Source |
|---|---|---|
| Status ATK (melee) | `STR + ⌊STR/10⌋² + ⌊DEX/5⌋ + ⌊LUK/5⌋` | iRO |
| Status ATK (bow) | `DEX + ⌊DEX/10⌋² + ⌊STR/5⌋ + ⌊LUK/5⌋` | iRO |
| MATK | min `(INT + ⌊INT/7⌋²) + weaponMATK + mastery` ~ max `(INT + ⌊INT/5⌋²) + weaponMATK + mastery`, then × (1 + MATK%) | iRO, **REO** (flat `weaponMATK`) |
| weaponMATK (Spellcaster staff) | base `2 + 0.65 × (Lv − 1)` (stands in for gear upgrades, like weapon ATK) + staff gear `m × 2.2` | **REO** (replaces the old +20% MATK on the staff) |
| HIT | `DEX + BaseLv` (+ passives) | iRO |
| FLEE | `AGI + BaseLv` (+ buffs) | iRO |
| Perfect dodge | `1 + LUK × 0.1` % | iRO |
| CRIT | `1 + LUK × 0.3` % (+ passives); target LUK/5 reduces it | iRO |
| Max HP | `baseHP × (1 + VIT/100)` | iRO |
| Max SP | `baseSP × (1 + INT/100)` | iRO |
| Soft DEF | `⌊VIT × 0.8⌋` flat | iRO (≈) |
| Hard DEF | armor % | iRO |
| Soft MDEF | `⌊INT / 2⌋` flat | **REO** (classic ≈ 1 per INT) |
| Attack delay | `base × (1 − AGI×0.004 − DEX×0.001)`, min 0.2 s; ASPD = `200 − 50 × delay` | iRO (−0.4% / −0.1%), cap 190 |
| Cast time | `VCT × vctMul + FCT × fctMul` (§2b) | iRO Renewal |
| HP regen /s | `(MaxHP/200 + VIT/5) / 4` | iRO per tick, adapted |
| SP regen /s | `(MaxSP/100 + INT/6 + 1) / 2` | iRO per tick, adapted |
| Sitting | HP and SP regen × 3 while sitting (v20.1, see `UI-UX.md` §23) | |
| Potion healing | Red: `120 × (1 + VIT×0.02)` · Blue: `60 × (1 + INT×0.01)` | iRO |

Ranger (v21f): **Ranger Mastery** adds DEX +Lv and AGI +Lv to the stats and HIT +Lv; **Focusing** then multiplies DEX and AGI by 1.06–1.24 (floored, v27a) while it runs (`derive`, `p.focus`).

Fighter (v22e): **Weapons Mastery** adds ATK +4 per level to `mastery`; **Shield Mastery** (while a shield is worn) adds STR +Lv and VIT +Lv to the stats, multiplies soft and hard DEF by `1 + 0.02 × Lv` and the attack delay by `1 + 0.02 × Lv`; **Forbear** (removed v22h) added MDEF +Lv%; **Logging** (v27a: an attack skill) hurls logs × (30–180%) ATK (up to 2–5 logs) at a 5 × 5 square (physical, no crit, same formula as §2); **Gaslighting** lowers a monster's soft DEF by 10–55% and raises its ATK by 5–32% (`mprof()`); **Timber!!** adds its HIT bonus (+5 per level) to the hit formula below (`hitBonus`).

**Beginner splash (v23) and Hit & Slash (v24i).** A Beginner basic attack runs Hit, Hit, Slash with ratios `combo = [1, 1, 1.5]` (100%, 100%, 150% ATK; back to Hit after 2 s without a swing). A swing that lands also hits every other monster with `max(|dx|, |dy|) ≤ 2.5` from the target (5 × 5) for `0.6 ×` that swing (`ratio × combo × splash`: 60% ATK, or 90% on a Slash; cannot crit). The Slash is delivered by a dash through the target (v24j, positions only; the damage rule is the same). The simulator (`REOC.simulate`) plays the same combo and starts it again at each new target. Compared with v23 this is about +5–17% Beginner damage (simulator, 6 seeds, Lv 3–10, single and packs of 3). **Walk speed (v26b):** the player walks at 4.968 tiles/s (`PLAYER_SPEED`, was 4.32), × 1.25 with Accelerator, × 0.65 while Soaked.

**Flinch (v22e).** A physical hit from a monster (basic attack or non-magic monster skill) stops the player's movement for 0.3 s (`player.flinch`); attacks and skills go on. Forbear removed it for 7 hits until v22h; nothing removes it now.

**Range (v22c).** The player's attack and skill range is a square, like RO: a target is in range when `max(|dx|, |dy|) ≤ range` (`rdist`), so range 9 covers the 19 × 19 tiles round the player and diagonals reach as far as straight lines. Monsters (aggro, chase, their own skills) still measure a straight line (`dist`). Skill areas written A × A are the whole width (3 × 3 = 1.5 tiles each way).

Stat points: 48 at creation, `⌊lv/5⌋ + 3` per level (1,273 total at Lv 99). Raising `x → x+1` costs `⌊(x−1)/10⌋ + 2` (628 for 1 → 99). **Stat reset (v24a):** every stat back to 1 and all points returned; the first reset is free, each one after costs 1,000,000 Bytes (`stResetCost`, `S.stResets`), and the game asks first.

## 2. Physical damage

```
hit%   = clamp(80 + HIT + hitBonus − targetFLEE, 5, 95)            // iRO; hitBonus: Timber!! +5 per level (v22e)
crit%  = CRIT × critMul − targetLUK/5   (basic attacks; among the skills in use only Aim Strike (×0.5, v21h); Piercing Shot (×2) was removed in v22b)
weaponRoll = weaponATK × U(lo, 1),  lo = min(1, 0.5 + DEX×0.005)    // DEX narrows the roll; DEX 100 = always max
raw    = (statusATK + weaponRoll + masteryATK) × skill% × element × bonus
bonus  = … (the Ranger distance bonus and leap shot left with Steady Aim / Evasive Leap in v22b)
normal = max(1, ⌊raw × (1 − hardDEF × (1 − ignoreDEF)) − softDEF⌋)
crit   = ⌊(statusATK + weaponATK + mastery) × skill% × element × bonus × 1.4⌋   // ignores DEF and FLEE
```
**REO:** crits get ×1.4 (classic crits only use max roll and ignore DEF).


## 2b. Casting, cooldown and Global Delay (v20.9)

**v23c: Spellcaster skills have no cast (VCT / FCT) and no Global Delay**; they go off the moment they are used and only their own cooldown limits them (`SKILL-SPEC.md` §1, §3–3g). The rules below still apply to the other archetypes' skills.
Every skill can have up to four timing values. A value a skill does not state is 0.

| Value | Field | What it does | Reduced by |
|---|---|---|---|
| Variable Cast (VCT) | `vct` | Cast time that stats shorten | Stats: `× (1 − √((DEX × 2 + INT) / 530))`, 0 once DEX × 2 + INT ≥ 530; gear that says it lowers VCT (`ab.vct` %, multiplies) |
| Fixed Cast (FCT) | `fct` | Cast time that stats do not touch | Gear that says it lowers FCT (`ab.fct` %) only |
| Skill Cooldown | `cd` | Locks **this** skill | Gear only: the *Cooldown* ability (`ab.cdr`, 5–15%) |
| Global Delay | `gd` | Locks **every** skill (basic attacks stay free) | Gear only (`ab.gd` %); no item has it yet |

- Real cast = `VCT × vctMul + FCT × fctMul` (`castTime()` in the code). Under 0.05 s the skill goes off at once.
- The cast starts after SP is paid. Moving, a new order or a target loss cancels it and refunds the SP.
- Cooldown and Global Delay both start when the cast **ends**.
- Every spell's cast time is all VCT for now (FCT 0) until NIIQ sets FCT values.
- Examples (VCT left): DEX 50 / INT 50 → 47%; DEX 99 / INT 1 → 39%; DEX 1 / INT 99 → 56%; DEX 150 / INT 230 → 0%.

- v27a: Timber!!, Logging, Aim Strike and Aiming Shower have no cast either; Cloud Flare has VCT 0.4 s. A dodge cancels a cast and refunds its SP (§9).

## 3. Magic damage
```
MATKroll = U(MATKmin, MATKmax)                                  // MATKmin/max already include weaponMATK and MATK%
dmg = max(1, ⌊MATKroll × skill% × element × (1 − targetMDEF%) − targetSoftMDEF⌋)     // never misses
```

## 3b. Overload (เกินพิกัด): magic critical — DRAFT, not in code or the simulator yet

Overload is the magic counterpart of a physical critical hit. Spec from NIIQ; items marked ⚠ are not decided (see the list below).

```
over_dmg = ⌊(statusMATK + weaponMATK + mastery) × skill% × element × bonus × 1.3⌋     // Overload Damage (ดาเมจเกินพิกัด)
over%    = CRIT × overMul − targetLUK/5                                              // Overload Chance (อัตราเกินพิกัด)
```
- `overMul` (Overload Multiple, ตัวคูณอัตราเกินพิกัด) is set per skill. If a skill does not state it, it is **1**.
- Rolled **per hit** for True multi-hit skills (see `SKILL-SPEC.md` for hit types). Example: Fire Bolt Lv 5 (10 fireballs since v20.18) rolls Overload 10 times per cast.
- Compare physical: crit = `… × 1.4`, chance `CRIT × critMul − targetLUK/5`.

**⚠ Open items**
1. `statusMATK`, `weaponMATK` and `mastery` do not exist for magic. Today: `MATKroll = U(MATKmin, MATKmax)` from INT, × (1 + gear MATK%) (§1, §3).
2. The formula has no `(1 − targetMDEF%)` and no `− targetSoftMDEF`. Does Overload ignore MDEF, as a physical crit ignores DEF?
3. `overMul` below 1 with a flat `− targetLUK/5`: at `overMul` 0.5 and CRIT 1 the chance is 0 against any monster with LUK ≥ 3 (monster LUK is 5–13).
4. Default `overMul` = 1 makes every magic skill able to Overload; physical only crits on basic attacks and Piercing Shot.
5. Does the *Crit damage* ability (+10–30%) apply to Overload? Does Overload use the CRITICAL! floating text, or its own label?

## 3b. Overload (เกินพิกัด): magic critical — DRAFT, not in code yet

Overload is the magic counterpart of a physical critical hit. Spec from NIIQ; items marked ⚠ are assumptions waiting for a yes or no.

```
over_dmg = ⌊(statusMATK + weaponMATK + mastery) × skill% × element × bonus × 1.3 × (1 − targetMDEF%) − targetSoftMDEF⌋   // Overload Damage (ดาเมจเกินพิกัด)
over%    = max(0, CRIT + overBonus − targetLUK/5) × overMul                                                              // Overload Chance (อัตราเกินพิกัด), capped at 100
```
- `overBonus` (v20.6) is the flat +% from **Overload Energy** (+1% per skill level, `SKILL-SPEC.md` §3d). It raises the Overload Rate only, not physical CRIT. The Status window's Overload Rate shows `CRIT + overBonus`.
- `overMul` (Overload Multiple, ตัวคูณอัตราเกินพิกัด) is set per skill. **A skill that does not state it has overMul 0: it cannot Overload.** (Physical crit works the same way: only the basic attack and Piercing Shot can crit.)
- Rolled **per hit** for True multi-hit skills (hit types are in `SKILL-SPEC.md`). Fire Bolt Lv 5 (10 fireballs since v20.18) rolls Overload 10 times per cast.
- **Magic does not ignore MDEF.** Overload still takes `(1 − targetMDEF%)` and `− targetSoftMDEF`.
- The chance now subtracts the target’s LUK first, then multiplies: `(CRIT − targetLUK/5) × overMul`. (The first draft subtracted after multiplying, which gave 0% at overMul 0.5 for almost every character.)
- ⚠ `statusMATK` is the top of the status range, `INT + ⌊INT/5⌋²`, the way a physical crit always uses the full weapon ATK. `weaponMATK` and `mastery` are the same values as in §1 (Spellcaster has no mastery passive yet, so 0), and MATK% multiplies the total as it does for normal hits. In other words `over_dmg` uses `MATKmax` from §1.
- Compare physical: crit = `… × 1.4`, ignores DEF and FLEE, chance `CRIT × critMul − targetLUK/5` (§2).

**⚠ Still open**
1. Does the *Crit damage* ability (+10–30%) apply to Overload? Does Overload use the CRITICAL! floating text or its own label (for example OVERLOAD! / เกินพิกัด!)?
2. How strong Overload should be. In the draft simulator (Lv 30, full tier-30 ★3 gear, CRIT ≈ 11, Fire Bolt Lv 5) it adds only about +1.0% damage at overMul 0.5 and ×1.3, +1.4% at overMul 1, +3.6% at overMul 2 with ×2.0. Spellcaster CRIT comes only from rings, bracelets and affixes, so it stays low.

## 4. Heal (v22i, NIIQ — not shown to players)
```
Heal = ⌊(BaseLv + INT) / 5⌋ × SkillLv × 3 × (1 + RecoveryEffect + H.PLUS) + MATK
```
Recovery Effect = SkillLv % (Heal Lv 10: +10%); H.PLUS = the gear's healing bonus (Heal%); MATK = one roll between MATK min and max. First Aid stays flat (50 HP × healing bonus). In-game text and the wiki show only Recovery Effect, never the formula.
Example: Lv 20 Supporter with auto stats, average MATK: Heal Lv 1 → 62, Lv 5 → 164, Lv 10 → 302.

Edict of Collapse (v22i): the Supporter's basic attack is a physical hit whose ATK term is the MATK roll (`MATK min..max × ratio × element`, then hard / soft DEF; a crit uses MATK max × 1.4).

## 5. Elements

| Attacker \ Defender | Fire | Water | Wind | Earth |
|---|---|---|---|---|
| Fire | 0.75 | 0.75 | 1.0 | **1.5** |
| Water | **1.5** | 0.75 | 0.75 | 1.0 |
| Wind | 1.0 | **1.5** | 0.75 | 0.75 |
| Earth | 0.75 | 1.0 | **1.5** | 0.75 |

Neutral and Holy deal 1.0 to these elements. Elemental Attunement adds +0.05 per level (Lv 1–5): 1.5 → 1.75 at Lv 5, and (v22j) multiplies MATK min and max by 1 + 0.02 × Lv. **REO:** classic weak multipliers go lower than 0.75.

**Status debuffs (v20.18, Burning v21e).** A **Frozen** monster (Freezer) takes **+0.5** on the Wind multiplier, a **Petrified** one (Petrifaction) **+0.5** on the Fire multiplier, a **Burning** one (Fire Bolt) **+0.5** on the Water multiplier, added after the table and Attunement: `element = table (+ Attunement) + 0.5`. Freeze and Petrifaction stop the monster from moving and attacking; Burning does not, but it burns for `magicHit(ratio 0.1, Fire)` every second (no Overload). A new Freeze ends Burning.

**Splash (v23c).** Every Fire Bolt fireball that hits also hits every other monster in a 5 × 5 square round the target for a flat **70% MATK**, Fire, no Overload (v21e–v22j: 3 × 3 at 50% of the fireball; Freezer's splash while Frozen is gone since v23c, it hits a 5 × 5 area round the caster itself). ⚠ Placeholders until NIIQ gives them: chance `skill% × (1 − MDEF%) − LUK/5`, time `3–7 s by skill level × (1 − MDEF%)`, bosses immune (`SKILL-SPEC.md` §3h).

| Monster | Lv | Element | HP | ATK | Hard DEF | Soft DEF | MDEF | HIT | FLEE |
|---|---|---|---|---|---|---|---|---|---|
| Lumite | 1 | Water | 60 | 10 | 2% | 1 | 5% | 20 | 10 |
| Crawlix | 3 | Earth | 125 | 17 | 10% | 3 | 0% | 28 | 15 |
| Oculoth | 5 | Fire | 250 | 32 | 5% | 5 | 20% | 35 | 12 |
| Nebulite | 6 | Wind | 170 | 26 | 5% | 5 | 15% | 40 | 30 |
| Shardback | 8 | Earth | 280 | 34 | 25% | 8 | 5% | 45 | 25 |
| Cryoculus | 10 | Water | 450 | 46 | 10% | 10 | 30% | 55 | 22 |
| Glacilite | 11 | Water | 540 | 44 | 8% | 10 | 20% | 62 | 34 |
| Rimeback | 13 | Earth | 760 | 54 | 28% | 13 | 8% | 68 | 30 |
| Magnoculus | 15 | Wind | 1,000 | 66 | 12% | 15 | 32% | 74 | 28 |
| Mirelite | 16 | Water | 1,050 | 62 | 8% | 14 | 20% | 72 | 36 |
| Bogback | 18 | Earth | 1,300 | 68 | 26% | 17 | 8% | 77 | 30 |
| Phosphoculus | 20 | Wind | 1,600 | 74 | 12% | 18 | 34% | 82 | 30 |
| Gale Hound | 21 | Wind | 1,550 | 70 | 10% | 18 | 10% | 84 | 42 |
| Lodeback | 23 | Earth | 1,850 | 76 | 28% | 21 | 8% | 87 | 30 |
| Stormwraith | 25 | Wind | 1,950 | 78 | 8% | 17 | 26% | 90 | 44 |
| Faultcrawler | 26 | Earth | 2,000 | 78 | 22% | 22 | 8% | 90 | 36 |
| Tidewraith | 28 | Water | 2,300 | 84 | 8% | 16 | 25% | 96 | 44 |
| Strata Golem | 30 | Earth | 3,200 | 100 | 26% | 26 | 12% | 104 | 24 |
| Cinderling | 31 | Fire | 3,000 | 104 | 10% | 24 | 22% | 112 | 54 |
| Magmaback | 33 | Fire | 4,000 | 122 | 26% | 34 | 12% | 120 | 40 |
| Ashen Sentinel | 35 | Fire | 5,200 | 140 | 24% | 38 | 26% | 128 | 30 |
| Deepling | 36 | Water | 5,400 | 160 | 10% | 40 | 22% | 132 | 58 |
| Drowned Archer | 38 | Water | 6,400 | 185 | 16% | 46 | 20% | 138 | 56 |
| Trench Sentinel | 40 | Water | 7,800 | 215 | 26% | 52 | 28% | 144 | 36 |
| Scoria Hound | 41 | Fire | 9,000 | 312 | 14% | 60 | 14% | 150 | 72 |
| Cinderbow Revenant | 43 | Fire | 12,000 | 366 | 18% | 70 | 20% | 168 | 60 |
| Pyroclast Magus | 45 | Fire | 15,600 | 420 | 20% | 76 | 36% | 176 | 46 |
| Isocrawler | 46 | Earth | 17,500 | 440 | 24% | 80 | 16% | 180 | 60 |
| Half-Life Magus | 48 | Wind | 20,500 | 470 | 20% | 84 | 36% | 186 | 50 |
| Promethium Colossus | 50 | Earth | 26,000 | 520 | 30% | 90 | 22% | 192 | 34 |
| **Gadolith (boss)** | 20 | Earth | 8,000 | 58 (attack every 2.6 s) | 25% | 12 | 20% | 80 | 20 |

Elite: Lv +2, HP ×5, ATK ×1.6, soft DEF +3. Bosses are not Elites: they have their own stats, are immune to stun and freeze, and Crystal Slam deals ATK × 1.8 in an area (see `FIELD-03.md`).

## 6. Monster → player
```
perfect dodge first (1 + LUK×0.1 %)
hit% = clamp(80 + monsterHIT − playerFLEE, 5, 95)
dmg  = max(1, ⌊monsterATK × U(0.85, 1.15) × (1 − playerHardDEF) − playerSoftDEF⌋)
Grace shield absorbs first.
```

## 7. Combat Power (CP)
```
CP = DPS × 6 + EffectiveHP / 20
DPS          = simulated 180 s vs a mix of all field monsters, using the archetype's own skill AI
EffectiveHP  = MaxHP / (1 − hardDEF) + softDEF × 30
```
It uses the simulation because counting only basic attacks undervalued Spellcasters by about 2.5× (see the test report).

## 7b. Gear and herbs (v7)
Equipped gear feeds the same derivation as the base stats: weapon ATK adds to weapon ATK (a Spellcaster staff adds its `m × 2.2` to weaponMATK instead), armor/legs/off-hand add to soft DEF, Off-hand adds hard DEF %, necklace adds HP and SP, ring adds CRIT and HIT, and each piece's primary stat adds to the character's stats before the formulas run. Herb buffs apply afterwards: Ember Root ×1.1 ATK, Frost Bloom ×1.15 soft DEF, Sage Leaf ×1.5 SP regen. CP and offline idle use the same totals (see `ITEMS.md` §3).

## 8. Offline idle (VIP and non-VIP)
Kills per hour now come from the same simulator, using the character's real stats, skills and map monsters (deaths included). Reward rules (80% / 100% / 120%, Token upgrades) are unchanged; see `IDLE.md`.

## Aggressive monsters, monster skills and debuffs (v19)
- **Aggressive:** monsters with an aggro range (4–8 tiles by kind, Elites +1) start chasing the player at ×1.6 speed and attack first. There is a 3 s grace after any map change. Field 01–03 monsters and two of the three kinds in Phosphor Mire stay passive (since v27a they do use one skill each once they fight: §9).
- **Monster skill:** a red circle marks the ground (around the monster, or on the player's position at cast time). After the wind-up (0.8–1.4 s) a player still inside takes `ATK × mult × U(0.9, 1.1) × (1 − hardDEF) − softDEF`. Skill tables are in `FIELD-GEOSYNCLINE.md` and `FIELD-RUINS.md`. Skills ignore the player's element and cannot miss.
- **Burning:** `0.10 × monster ATK` per second for 4–6 s (stacks by taking the longer time and the higher damage). **Soaked:** movement speed ×0.65 for 4 s.
- The simulator (`simulate`) still treats monsters as plain melee, so skills and debuffs are extra danger on top of the numbers in the balance tables.
- **Entry gates:** Path to the Geosyncline needs Base Lv 25 and CP 2,000; Road to the Ruins needs Lv 30 and CP 3,000; Ashfall Ruins needs Lv 40 and CP 6,000 (`combatPower`).
- **Ranged monsters (v22, `MON.rng`):** stop at `rng` tiles and shoot; the hit (normal `monHit`: HIT vs FLEE, armor) lands when the projectile arrives (0.30 s arrow, 0.38 s orb) if the monster is still alive.
- **Magic monster damage (v22, `MON.mag`, skills with `mg`):** never misses, ignores hard and soft DEF: `max(1, round(ATK × r × (1 − MDEF) − soft MDEF))`, r = U(0.85, 1.15) for basic hits and `mult × U(0.9, 1.1)` for skills (`magDmg`).
- **Boss enrage (v22, `MON.enrage`):** below that share of max HP the boss attacks 1.3× faster, its slam cooldown is ×0.6 and its skill cooldowns tick 1.5× faster (Magma Gatekeeper: 30%).

## 9. Active combat (v27a)
Constants: `FIN`, `MK`, `RX`, `BRK`, `DG` in `REOC`.

### Dodge (`DG`, `dodge()`)
| | |
|---|---|
| Input | Space, or the dodge button. Fields only; nothing happens in town, while dead or in a dialog |
| Charges | 2, one back every 3.2 s |
| Move | 2.8 tiles in 0.2 s, stops at walls; no damage for 0.38 s |
| Direction | the way you are walking (no target) → out of the red circle → away from the nearest attacker; turns if a wall is in the way |
| Cancels | a cast (SP refunded), sitting, flinching |
| **Perfect Dodge** | pressed inside a circle in its last 0.5 s (its rim turns gold): 0.45 s slow motion (off with reduced motion), the charge comes back, +8% Max SP, **Counter** 3 s: ×1.5 damage and ×2 Break |
| Idle | reacts to 60% of circles, never a Perfect |

### Break gauge (`BRK`, `addBreak()`)
| | Normal | Elite | Boss |
|---|---|---|---|
| Gauge | 8 | 20 | 45 |
| Broken for | 2.5 s | 3 s | 4 s |

- A Broken monster loses the skill it was winding up ("INTERRUPTED!"), cannot move or attack (bosses too, unlike Stun) and takes **×1.4 damage**.
- Every hit adds its weight, **×3 while the monster winds up a skill**. A multi-hit skill splits its weight over its hits. The gauge drains 2 per second after 5 s without a hit.
- Each break makes an Elite's or boss's gauge ×1.25 bigger, up to ×2.

| Weight | Hit |
|---|---|
| 1 | basic hit, Gaslighting |
| 2 | Finisher, Aim Strike |
| 3 | Timber!!, Fire Bolt, Freezer, Aiming Shower (+1 per Mark), Cloud Flare (+1 per Halo), Logging (+1 per log) |
| 4 | Heavy Strike, Lightning Spear, Petrifaction, slam into a wall |
| 6 | elemental reaction |

### Basic chain and Finisher (`FIN`)
| | Step 1 · 2 · 3 | Third step also |
|---|---|---|
| Beginner | 100 · 100 · 150% | dash (every step splashes, §1) |
| Fighter | 90 · 90 · 140% | 50% splash on 3 × 3 |
| Ranger, Spellcaster, Supporter without an Edict | 90 · 90 · 150% | |
| Edict of Collapse / Radiance | 90 · 90 · 140% | |

The % multiplies the class's own basic attack. A Finisher that hits takes **0.6 s off every running skill cooldown** and returns **2% Max SP**.

### Marks and Halos (`MK`)
Aim Strike leaves a **Mark**, a Supporter's basic hit leaves a **Halo**: at most 5 on a monster, gone after 12 s without a new one. Aiming Shower spends Marks (+35% damage each); Cloud Flare spends Halos (+20% damage and a heal of 1.5% Max HP each).

### Elemental reactions (`RX`)
| Reaction | Spell | On |
|---|---|---|
| Shatter | Wind | Freeze |
| Magma Burst | Fire | Petrifaction |
| Steam Burst | Water | Burning |

`(2 + 0.4 × skill Lv) × MATK` on a 5 × 5 square. Each application of a status reacts once.

### Monster skills in Fields 01–03 (`MSK`)
| Skill | Used by | Circle | Wind-up | Damage | Cooldown | Range |
|---|---|---|---|---|---|---|
| Pounce | Lumite, Nebulite, Glacilite | on you, 1.4 | 1.1 s | ATK × 2.2 | 6–9 s | 5 |
| Shell Spin | Crawlix, Shardback, Rimeback | round itself, 2.2 | 1.2 s | ATK × 2.3 | 7–10 s | 2.4 |
| Piercing Gaze | Oculoth, Cryoculus, Magnoculus | on you, 1.7 | 1.1 s | ATK × 2.2 | 7–10 s | 7 |
| Shard Rain | Gadolith (besides Crystal Slam) | on you, 2.4 | 1.2 s | ATK × 2.0 | 6–9 s | 9 |

The first use comes 0.8–2.4 s into the fight (`first`), so a monster shows its skill before it dies.

### Balance (simulator, 4 seeds, 240 s, no gear)
CP, v26e → v27a:

| | Lv 10 | Lv 20 | Lv 30 | Lv 38 |
|---|---|---|---|---|
| Beginner | 206 → 233 | 411 → 439 | 623 → 808 | 969 → 1,280 |
| Fighter | 670 → 823 | 1,039 → 1,361 | 1,475 → 1,889 | 1,757 → 2,275 |
| Ranger | 510 → 567 | 789 → 897 | 1,196 → 1,288 | 1,481 → 1,754 |
| Spellcaster | 274 → 316 | 524 → 619 | 945 → 1,036 | 1,674 → 1,774 |
| Supporter | 405 → 539 | 657 → 732 | 953 → 1,043 | 1,156 → 1,242 |

The simulator plays the chain, marks, logs and reactions. It does **not** model Break, dodging, Counter or monster skills, so an active player does better than these numbers. ⚠ The CP gates (2,000 / 3,000 / 6,000) were not changed.
