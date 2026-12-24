# Gadolinium Field 02 — ทุ่งแกโดลิเนียม 02

> Part of the REO docs. Sub-title: **Amber Dusk Meadows / ทุ่งอำพันยามสนธยา**. Recommended CP **450**.

Reached from the **upper-right portal** of Gadolinium Field 01 (tile 30, 2). Arrival at the lower-left portal (≈19, 46), which leads back to Field 01.

Look: violet dusk grass, amber/rose glowing mushrooms and crystals, amber nectar pools, dusk-violet and autumn trees.

**Origami look (v26d, Settings > Graphic > Map art):** plum ground sheets, apricot kraft path, coral pleated pools with a cream rim, orange and pink umbrella mushrooms, pink, violet and amber trees. Same tiles, blocks and spawns as the normal look.

## Travel
The lower-left portal leads to Field 01. The new **upper portal (19, 2)** leads to Field 03.

## Monsters (passive)

**Packs (v21c):** besides the scattered monsters, the map has 3 packs, one per kind (Nebulite ×6, Shardback ×5, Cryoculus ×4, normal monsters, no Elites). Each pack gathers within 2.5 tiles of a centre picked at load inside that kind's zone (at least 8 tiles from portals, 14 tiles from the other packs), wanders only 3 tiles around it and respawns next to it. When one member is hit or spots you, every member within 10 tiles charges too.

| ID | Name (EN / TH) | Art (`MONSTER-ART.md`) | Lv | HP | ATK | DEF | Base / Job EXP | Bytes | Drop | Count | Zone (x · y) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `nebulite` | Nebulite / เนบิไลต์ | Lumite (blue) | 7 | 170 | 26 | 6 | 64 / 42 | 7–14 | Nebula Gel 40% | 9 + 1 Elite | 4–30 · 28–45 |
| `shardback` | Shardback / ชาร์ดแบ็ค | Crawlix (violet/amber) | 9 | 280 | 34 | 10 | 100 / 68 | 9–18 | Amber Shard 35% | 7 + 1 Elite | 8–44 · 13–32 |
| `cryoculus` | Cryoculus / ไครโอคูลัส | Oculoth (ice) | 11 | 450 | 46 | 13 | 170 / 110 | 11–22 | Frost Lens 30% | 5 + 1 Elite | 20–46 · 3–18 |

**Skill (v27a):** once it fights, each kind uses one skill with a red circle: Nebulite Pounce, Shardback Shell Spin, Cryoculus Piercing Gaze. Numbers: `COMBAT-FORMULAS.md` §9.

## Elite monsters (every field map)

One Elite per monster type per map.

| Property | Value |
|---|---|
| Visual | Same art ×1.3, rotating gold/violet magic circle at the feet, warm aura, gold “★ Elite” name |
| Level | base +2 |
| HP / ATK / DEF | ×5 / ×1.6 / +3 |
| EXP / Bytes | ×5 / Level × rand(3, 5) Bytes (v24k; the Elite Level, +2) |
| Drops | Guaranteed ×3 of the type’s material, 35% Elite Core |
| Respawn | 45–60 s |
| Idle | Idle skips Elites unless Base Lv ≥ Elite Lv + 3 |
