# Quests & Auto-quest

> Part of the REO docs.

## Rules
- Unlimited quests can be accepted at once.
- **v28t:** there is no quest list on the main screen; quests are read on the **Quests** page of the tablet (a window in portrait and on phones). Colours by type: **Main** gold `#E9C46A`, **Job** violet `#B98CFF`, **Side** blue `#5AA9FF`, **Normal** green `#3FC6A8`.
- Quest progress updates live: the open Quests page refreshes on every kill, no reopening needed.
- Quests page: accept, auto, abandon (not Main). Tracking and its limit of 5 were removed in v28t.
- **Auto-quest:** **Auto** on the Quests page closes it and walks the hero to the next objective across maps (via portals): talks to the NPC, touches the crystal, or hunts the right monsters until done. Any manual map click cancels it.

## Objective types
`talk(npc, take?)` · `crystal` · `reach(map)` · `kill(map, mon?, elite?, n)` · `collect(item, n, consume?)` · `gather(item, map, n)` (v23a: pick up quest crystals on the map; auto-quest walks to the nearest one)

## Quests window
Available quests are **grouped by map** (the 10 levelling maps in level order, then General) with the map's recommended CP, and sorted by monster level. Each row shows type, repeatable tag and the monster level.

## Current quests
| ID | Type | Title (EN / TH) | Stages | Reward |
|---|---|---|---|---|
| `arch` | **Job** (violet `#B98CFF`), starts automatically at Job Lv 10 + Basic Skill Lv 10, can't be abandoned | Archetype Trial / บททดสอบอาร์คีไทป์ | defeat 1 Elite (any field) → return and choose 1 of 4 archetypes | 500 Base EXP, 30 Tokens, becomes C1, plus the full **10-piece class set** of the chosen archetype (**Lv 10**, Common, no random options), worn at once. Beginner pieces go to the bag |
| `main` | Main | A New Beginning / จุดเริ่มต้นใหม่ | Lumi → Bors → Crystal → 5 kills in Field 01 → reach Field 02 → 3 kills in Field 02 → reach Field 03 → gather 2 Scandium Crystals in Field 03 → bring them to Lumi (see below) | per stage; 9 chapters in total (see below) |
| `qs_gel` | Side | Glowing Lamp Oil / น้ำมันตะเกียงเรืองแสง | collect 8 Lumite Gel → Bors | 150 / 90 EXP, 300 Bytes |
| `qs_crawl` | Side | Crawler Control / กำจัดเจ้าตัวคลาน | 12 Crawlix → Veyra | 260 / 150 EXP, 15 Tokens |
| `qs_eye` | Side | Eyes in the Dusk / ดวงตาในยามสนธยา | 6 Cryoculus → Veyra | 600 / 300 EXP, 25 Tokens |
| `qn_ore` | Normal, daily | Ore Delivery | 3 Gadolinium Ore | 200 / 100 EXP, 500 Bytes |

The hunting quests (including Hunt: Lumite, Nebulite and Shardback) are listed in the next section.


## Hunting quests per map (v6)
Every monster has one daily **Normal** hunt (15 kills, Hunt Lumite/Nebulite/Shardback keep their older counts of 15/12/10). **One formula for all hunts:** Base EXP = kills × monster EXP × 0.9, Job EXP the same with Job EXP, Bytes = kills × average Bytes × 1.6. The reward is shown as a bonus on top of the EXP from the kills. **Elite hunts are the exception: each one pays only 1 Tokens** (no EXP, no Bytes).

| Quest | Map | Goal | Base EXP | Job EXP | Bytes |
|---|---|---|---|---|---|
| Hunt: Lumite (`qn_lumite`) | 01 | 15 × Lumite | 122 | 81 | 36 |
| Hunt: Crawlix (`qn_crawlix`) | 01 | 15 × Crawlix | 284 | 176 | 108 |
| Hunt: Oculoth (`qn_oculoth`) | 01 | 15 × Oculoth | 540 | 351 | 180 |
| Hunt: Nebulite (`qn_nebulite`) | 02 | 12 × Nebulite | 324 | 216 | 173 |
| Hunt: Shardback (`qn_shard`) | 02 | 10 × Shardback | 324 | 207 | 192 |
| Hunt: Cryoculus (`qn_cryoculus`) | 02 | 15 × Cryoculus | 648 | 419 | 360 |
| Hunt: Glacilite (`qn_glacilite`) | 03 | 15 × Glacilite | 500 | 324 | 396 |
| Hunt: Rimeback (`qn_rimeback`) | 03 | 15 × Rimeback | 662 | 419 | 468 |
| Hunt: Magnoculus (`qn_magnoculus`) | 03 | 15 × Magnoculus | 864 | 554 | 540 |
| Elite Hunt: Field 01 (`qe_field1`) | 01 | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Elite Hunt: Field 02 (`qe_field2`) | 02 | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Elite Hunt: Field 03 (`qe_field3`) | 03 | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Boss Hunt: Gadolith (`qb_gadolith`) | 03 | 1 × Gadolith | 2,500 | 1,500 | 2,500 (+20 Tokens) |
| Hunt: Mirelite (`qn_mirelite`) | Phosphor Mire | 15 × Mirelite | 635 | 405 | 576 |
| Hunt: Bogback (`qn_bogback`) | Phosphor Mire | 15 × Bogback | 797 | 513 | 648 |
| Hunt: Phosphoculus (`qn_phosphoculus`) | Phosphor Mire | 15 × Phosphoculus | 1,121 | 716 | 720 |
| Elite Hunt: Mire (`qe_mire`) | Phosphor Mire | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Hunt: Gale Hound (`qn_galehound`) | Magnetic Highlands | 15 × Gale Hound | 891 | 567 | 756 |
| Hunt: Lodeback (`qn_lodeback`) | Magnetic Highlands | 15 × Lodeback | 1,242 | 797 | 828 |
| Hunt: Stormwraith (`qn_stormwraith`) | Magnetic Highlands | 15 × Stormwraith | 1,701 | 1,080 | 900 |
| Elite Hunt: Highlands (`qe_highland`) | Magnetic Highlands | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Hunt: Faultcrawler (`qn_faultcrawler`) | Geosyncline | 15 × Faultcrawler | 1,269 | 810 | 936 |
| Hunt: Tidewraith (`qn_tidewraith`) | Geosyncline | 15 × Tidewraith | 1,634 | 1,040 | 1,008 |
| Hunt: Strata Golem (`qn_stratagolem`) | Geosyncline | 15 × Strata Golem | 2,363 | 1,512 | 1,080 |
| Hunt: Cinderling (`qn_cinderling`) | Ruins | 15 × Cinderling | 1,904 | 1,215 | 1,116 |
| Hunt: Magmaback (`qn_magmaback`) | Ruins | 15 × Magmaback | 2,714 | 1,742 | 1,188 |
| Hunt: Ashen Sentinel (`qn_ashsentinel`) | Ruins | 15 × Ashen Sentinel | 3,780 | 2,417 | 1,260 |
| Elite Hunt: Geosyncline (`qe_geo`) | Geosyncline | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Elite Hunt: Ruins (`qe_ruins`) | Ruins | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Hunt: Deepling (`qn_deepling`) | Abyssal Trench | 15 × Deepling | 2,849 | 1,823 | 1,296 |
| Hunt: Drowned Archer (`qn_drownbow`) | Abyssal Trench | 15 × Drowned Archer | 3,713 | 2,376 | 1,368 |
| Hunt: Trench Sentinel (`qn_trenchsentinel`) | Abyssal Trench | 15 × Trench Sentinel | 5,468 | 3,497 | 1,440 |
| Elite Hunt: Trench (`qe_abyss`) | Abyssal Trench | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Hunt: Scoria Hound (`qn_scoriahound`) | Ashfall | 15 × Scoria Hound | 4,415 | 2,822 | 1,476 |
| Hunt: Cinderbow Revenant (`qn_cinderbow`) | Ashfall | 15 × Cinderbow Revenant | 6,399 | 4,091 | 1,548 |
| Hunt: Pyroclast Magus (`qn_pyromagus`) | Ashfall | 15 × Pyroclast Magus | 8,991 | 5,751 | 1,620 |
| Elite Hunt: Ashfall (`qe_ashfall`) | Ashfall | 3 × Elite | 0 | 0 | 0 (+1 Token) |
| Boss Hunt: Magma Gatekeeper (`qb_magmagk`) | Ashfall | 1 × Magma Gatekeeper | 30,000 | 19,000 | 25,000 (+40 Tokens) |
| Hunt: Isocrawler (`qn_isocrawler`) | Promethium Hollow | 15 × Isocrawler | 6,804 | 4,361 | 1,656 |
| Hunt: Half-Life Magus (`qn_halfmagus`) | Promethium Hollow | 15 × Half-Life Magus | 8,978 | 5,751 | 1,728 |
| Hunt: Promethium Colossus (`qn_promcolossus`) | Promethium Hollow | 15 × Promethium Colossus | 13,338 | 8,546 | 1,800 |
| Elite Hunt: Hollow (`qe_hollow`) | Promethium Hollow | 3 × Elite | 0 | 0 | 0 (+1 Token) |

**Daily limit:** every repeatable (Normal) quest can be completed **once per day** (player's local date). After turning one in, the Quests window shows **Done today / ทำแล้ววันนี้** instead of Accept until the next day. The tag on these quests reads **Daily / รายวัน**.

## Main quest "A New Beginning": 9 chapters
| # | Objective | Reward (Base / Job EXP) | Other |
|---|---|---|---|
| 1 | Talk to Lumi | 40 / 20 | — |
| 2 | Talk to Bors | 60 / 30 | Red Potion ×5 |
| 3 | Touch the Crystal | 180 / 80 | 20 Tokens |
| 4 | Defeat 5 monsters in Field 01 | 200 / 100 | 30 Tokens |
| 5 | Reach Field 02 | 150 / 80 | — |
| 6 | Defeat 3 monsters in Field 02 | 400 / 200 | 50 Tokens |
| 7 | Reach Field 03 | 500 / 260 | — |
| 8 | Gather 2 Scandium Crystals in Field 03 | 800 / 450 | — |
| 9 | Bring the crystals to Lumi (she takes both) | 1,200 / 760 | 100 Tokens |

**Scandium Crystals (v23a, chapter 8):** while chapter 8 is active, **20** glowing cyan crystals (gold pulse ring) stand scattered over Field 03, at least 9 tiles apart and away from portals (`SCN_*`, `scnNodes`). Standing still on one starts a **2 s gather bar** over the hero ("Gathering…", `SCN_T`, `scnG`, `scnBar`); walking off, any new move order, death or a warp cancels it. When the bar fills: +1 **Scandium Crystal** (`qi_scan`, quest item, cannot be sold). The crystal vanishes and a new one grows at a random spot elsewhere. At most **2** can be carried (`SCN_CAP`); a 3rd is refused with a toast. The positions are not saved (new spots after a reload). Chapter 9 takes the 2 crystals (`take`).

Old saves: a save that already finished the old 8 chapters gets the quest back at chapter 9 (return to Lumi). Kill progress that is already above the new goal of 3 completes on the next kill.


## Quest items (v7)
Quest items are shown in the **Quest** tab of the Inventory and can't be sold or discarded. Current quest items: Lumite Gel (Glowing Lamp Oil), Gadolinium Ore (Ore Delivery), Crystal Heart (Gadolith boss hunt).
