# Items, Equipment & Inventory

> Part of the REO docs. Rules live here. Code: `items` module in `index.html` (`ITEMDB`, `GBASE`, `LOOT`, `gStats`, `gReqs`).

## 0b. Sets, rolls and abilities (v10)

**3 sets per class per tier (v24).** Each class has three set themes. Beginner has two tiers (Lv 1 and Lv 10); the four archetypes have five tiers (Lv 10, 20, 30, 40, 50). Every tier has its own version of each theme, so there are **66 sets** (Beginner 2 × 3 + archetypes 4 × 5 × 3). Set names carry a roman numeral for the tier (I = Lv 1–10, II = Lv 20, III = Lv 30, IV = Lv 40, V = Lv 50), e.g. *Ironclad III*.

| Class | Set 1 | Set 2 | Set 3 |
|---|---|---|---|
| Beginner | Wanderer (AGI) | Scout (HIT, FLEE) | Apprentice (INT) |
| Fighter | Ironclad (DEF%) | Vanguard (ATK%) | Warbreaker (CRIT) |
| Ranger | Windrunner (FLEE) | Huntmaster (ATK%) | Shadowstep (CRIT) |
| Spellcaster | Arcanist (MATK%) | Stormcaller (HIT) | Attuned (HP%) |
| Supporter | Lightbringer (MATK%, Heal%) | Sentinel (DEF%) | Blessed (SP, VIT) |

**Set bonus:** 3 pieces of the same set give the 3-piece bonus; 6 pieces give the 6-piece bonus (it replaces the 3-piece bonus). Bonuses grow slightly with the tier.

**Every piece is rolled.** A drop is not a fixed item. When it drops, it gets:
- **Stat roll:** the base stats are multiplied by a random factor between **0.85 and 1.15**.
- **Affixes:** extra random stats, picked from primary stats (STR, AGI, VIT, INT, DEX, LUK), ATK, DEF, HP, SP, HIT, FLEE, CRIT and the % stats (ATK%, MATK%, DEF%, HP%). Count by rarity: ★ 1 → 1, ★★ → 1, ★★★ → 2, ★★★★ → 2, ★★★★★ → 3.
- **Abilities** (special effects), count by rarity: ★ 0, ★★ 0–1, ★★★ 1, ★★★★ 1–2, ★★★★★ 2.

| Ability | Effect | Range |
|---|---|---|
| Lifesteal / ดูดเลือด | heal this % of damage dealt | 2–5% |
| Thorns / หนาม | reflect this % of damage taken back to the monster | 5–15% |
| Crit damage / ดาเมจคริติคอล | crit damage +x% | 10–30% |
| Cooldown / คูลดาวน์ | skill cooldowns −x% | 5–15% |
| Damage reduction / ลดดาเมจ | take x% less damage | 3–8% |
| SP on kill / SP เมื่อฆ่า | +x SP per kill | 5–15 |

**Affixes follow the base of the piece (v24).** The affix list is weighted by the piece's base, not picked evenly:
- **Physical base** (Beginner, Fighter, Ranger): leans to ATK, ATK%, CRIT and HIT, and to the physical stats STR, DEX and AGI.
- **Magic base** (Spellcaster, Supporter): leans to MATK, MATK%, INT, SP and HP.
- The class's primary stat (STR, DEX or INT) is weighted ×3 on top of that. Beginner gear also weights HIT ×3 (v24i). Code: `affWeights(arch)`, `pickAff()`, `AFF_W_PHYS`, `AFF_W_MAGIC`.

Pieces keep their rolls when they are equipped, sold or refined. The starter Beginner gear has no rolls (it is the same for everyone).

## 0c. Compare and multi-sell (v11)

**Compare before equipping.** Select a piece in the Inventory and the details show a comparison with the piece equipped in the same slot:
- every stat and affix that differs, shown as `old → new` with the change in green (gain) or red (loss);
- abilities too, with `NEW` when the slot had none and `−` when the new piece lacks one;
- an empty slot shows the full bonus as new.

Set bonuses are not part of the comparison (they depend on the whole set).

**Select many and sell.** ~~Press **Select many** in the Inventory.~~ **v19.2:** hold an item to start selecting (see the v19.2 section at the end). Tap pieces or stacks to add or remove them; the footer shows the count and the total Bytes. **Sell** sells everything chosen in one action. Stacks sell in full. Quest items are never sold and are skipped with a note.

## 1. Item types

| Type | Stacks | Examples | Sell | Discard |
|---|---|---|---|---|
| **Consumable** | yes | potions, herbs, Fly Wing | yes | yes |
| **Material** | yes | shells, gels, ores, Refine Ore | yes | yes |
| **Quest item** | yes | Lumite Gel, Gadolinium Ore, Crystal Heart | **no** | **no** |
| **Equipment** | no (each piece is its own item, with its own refine level) | gear by class, tier and rarity | yes | yes |

Stackable items total **94** (14 consumables, 80 materials/ores/quest items; v28a added 11 rare earth ores and 12 monster materials, v28b 15 ore shards). Equipment has **1,320** distinct pieces (see §3).

## 2. Consumables

| Item (EN / TH) | Effect | Sell | Source |
|---|---|---|---|
| Lesser Red Potion / ยาแดงระดับต้น | +80 HP | 15 | Lumite, shop |
| Red Potion / ยาแดง | +120 HP (+2% per VIT) | 30 | start (50), shop |
| Greater Red Potion / ยาแดงชั้นสูง | +400 HP | 120 | Oculoth, Magnoculus |
| Blue Potion / ยาฟ้า | +60 SP (+1% per INT) | 40 | start (50), shop |
| Greater Blue Potion / ยาฟ้าชั้นสูง | +200 SP | 110 | Cryoculus, shop |
| Apple / แอปเปิล | +30 HP | 8 | start (8) |
| Fly Wing / ปีกบิน | random teleport on this map | 60 | start (2), shop |

**Costumes (v24d; cash items since v24g):** sold in the Shop's **Cash Shop** tab for Tokens and kept in the bag's Cash tab (`cos_wingWhite`, `cos_staffCrystal`; `cash:1`, cannot be sold, can be stored). Wings of Pure Light / ปีกแห่งแสงบริสุทธิ์: Wings slot, every job, 60 Token. Frost Crystal Staff / คทาคริสตัลน้ำแข็ง: Weapon slot, Spellcaster only, 80 Token. **Death Warden set (v24m)**, four pieces worn separately: Death Warden's Skull Hood / ฮู้ดกะโหลกผู้คุมความตาย (`cos_wardenHood`, Head, every job, 70 Token), Death Warden's Smoke Cloak / ผ้าคลุมควันมืดผู้คุมความตาย (`cos_wardenCloak`, Clothes, every job, 90 Token), Death Warden's Scythe / เคียวแดงดำผู้คุมความตาย (`cos_wardenScythe`, Weapon, Fighter only, 100 Token), Death Warden's Chain Wings / ปีกโซ่ตรวนผู้คุมความตาย (`cos_wardenChains`, Wings, every job, 90 Token). Prices are placeholders. Head, Clothes and Wings costumes fit every job; weapon costumes fit one job. See `EQUIPMENT-SLOTS.md` §7.

| Glowmoss Herb / สมุนไพรเรืองแสง | +1.5% Max HP per second, 15 s | 40 | Crawlix, Nebulite |
| Ember Root / รากเอมเบอร์ | **+10% ATK**, 60 s | 50 | Shardback |
| Frost Bloom / ดอกไม้น้ำแข็ง | **+15% DEF**, 60 s | 50 | Glacilite |
| Sage Leaf / ใบเซจ | **+50% SP regen**, 60 s | 45 | Rimeback |
| Aether Dew / น้ำค้างอีเธอร์ | +40% Max SP | 60 | (shop later) |
| Super Red Potion / ยาแดงขั้นเทพ | +1,000 HP (v24) | 300 | Ashen Sentinel (3%) |
| Super Blue Potion / ยาฟ้าขั้นเทพ | +500 SP (v24) | 250 | Pyromagus (4%) |

**Quest item (v23a):** `qi_scan` Scandium Crystal / แร่สแกนเดียม: picked up from the crystals in Field 03 during the main quest, carry at most 2, handed to Lumi.

**Starting bag (v23a):** a new character starts with 50 Red Potions, 50 Blue Potions, 8 Apples and 2 Fly Wings (`S.inv` defaults). Existing saves keep what they have.

Herbs and potions use the hotbar/inventory "Use" button. A usable item can also be dragged from the bag onto any hotbar slot (`UI-UX.md` §25); gear, materials and quest items cannot go on the bar. Buffs show as icons under the character card.

## 3. Equipment

### Sets
- **5 class sets:** Beginner, Fighter, Ranger, Spellcaster, Supporter. Finishing the Archetype Trial gives the chosen archetype's starter set of 12 pieces (every type except Overhead and Aura; Lv 10, Common, no random options) and equips it (`giveClassSet`, see `QUESTS.md`).
- **12 gear types in 14 positions per class (v23k):** Head, Overhead, Aura, Face, Body, Arm, Mainhand, Offhand, Leg, Foot, Wrist (right and left) and Finger (right and left). Every type has items for all 5 classes (60 designs). Overhead and Aura are new; the old slots were renamed (Top Headgear → Head, Mid → Face, Lower Headgear → Arm with gloves, Armor → Body, Weapon → Mainhand, Shield → Offhand, Garment → Leg, Shoes → Foot, Bracelet → Wrist, Ring → Finger). See `EQUIPMENT-SLOTS.md`.
- **Tiers (v24):** Beginner Lv 1 and Lv 10; archetypes Lv 10, 20, 30, 40 and Lv 50 (one tier every 10 levels). Each piece needs its tier level to equip. Tiers above 50 come later.
- **5 rarities (tier stars):**

| Stars | Rarity (EN / TH) | Frame colour |
|---|---|---|
| ✪ | Common / ธรรมดา | white |
| ✪✪ | Uncommon / ดี | green |
| ✪✪✪ | Rare / หายาก | blue |
| ✪✪✪✪ | Epic / เอปิก | purple |
| ✪✪✪✪✪ | Legendary / ตำนาน | red |

Total: Beginner 12 types × 2 tiers × 5 rarities = 120, plus 4 archetypes × 12 types × 5 tiers × 5 rarities = 1,200. **1,320 pieces** (v24; before v24 every class had 10 tiers, 3,000 pieces).

### Stats of a piece
Let `m = (3 + Lv × 0.8) × rarity multiplier × (1 + 0.04 × refine)` with multipliers ×1, ×1.4, ×2, ×2.8, ×4.

| Slot | Bonus |
|---|---|
| Weapon | ATK = m × 2.2 (Spellcaster staff: weaponMATK = m × 2.2 instead, see `COMBAT-FORMULAS.md` §1) |
| Armor | DEF = m × 0.9, HP = m × 6 |
| Legs | DEF = m × 0.6, HP = m × 3 |
| Off-hand | DEF = m × 0.7, DEF% = rarity × 1% |
| Necklace | HP = m × 10, SP = m × 2 |
| Ring | CRIT = m × 0.08, HIT = m × 0.3 |
| All | Primary stat +m × 0.35 (STR for Fighter and Beginner, DEX for Ranger, INT for Spellcaster and Supporter) |
| All Beginner pieces (v24i) | HIT +m × 0.4 (main stat of Beginner gear: Lv 1 Common +2, Lv 10 Common +4; added to a ring's own HIT) |

Equipped gear adds to the combat stats (`REOC.derive` with `gear`). Gear counts in **CP**.

### Requirements (checked before equip)
1. **Level** ≥ the piece's level.
2. **Class** = the piece's class. A class change moves other classes' gear to the bag.
3. **Stat** (uncommon and above, not Beginner): primary stat ≥ `Lv × 0.5 + 6`.

Failing requirements show ✗ in the details; the Equip button stays disabled. *(v19.4: a failed requirement shows as a red pill in Item Info, and double-click to equip shows "cannot equip".)*

### Refine (ตีบวก)
**Only at Captain Veyra (v28p, NIIQ).** Talking to Veyra in Gadolinium opens the Refine Forge (`UI-UX.md` §35). Worn pieces and pieces in the bag can both be refined there. Item Info has no Refine button any more. Maximum **+20**.

| To | Chance | Refine Ore | Rare earth ×1: weapon | armour | accessory |
|---|---|---|---|---|---|
| +1 +2 +3 | 100% | 1 | – | – | – |
| +4 +5 +6 | 70% | 2 | Gadolinium | Gadolinium | Gadolinium |
| +7 +8 +9 | 40% | 3 | Cerium | Cerium | Cerium |
| +10 +11 | 24% | 4 | Praseodymium | Lanthanum | Cerium |
| +12 +13 | 13% | 5 | Neodymium | Samarium | Erbium |
| +14 +15 | 7% | 6 | Dysprosium | Holmium | Europium |
| +16 +17 | 4% | 7 | Terbium | Ytterbium | Thulium |
| +18 +19 | 2% | 8 | Lutetium | Lutetium | Lutetium |
| +20 | 1% | 10 | Promethium | Promethium | Promethium |

- Everything in the table is **per attempt**, and only full ores count, not shards.
- **Groups** (`REFINE_GRP`): weapon = mainhand, offhand, arm; armour = head, face, body, leg, foot; accessory = overhead, aura, wrist, finger.
- **Fee:** 50% of the piece's sell price (Bytes), so it rises with every +.
- **A failed attempt** costs the materials and the fee. The piece never breaks and its + never drops. There is no guarantee after many misses.
- **Average from +0:** +9 15 attempts / 34 Refine Ore, +15 67 / 316, +19 217 / 1,466, +20 317 / 2,466 (100 Promethium for the last step alone; 37% of players still miss after 100 tries). Fees for a Legendary Lv 50 piece: about 63,000 Bytes to +9 and 2.88 million to +20.
- **Server announcement (v28q, NIIQ):** every success from **+15** to +20 (`REFINE_ANN`) is announced as a system message: "[Player] ได้ทำการตี +15 [Item] สำเร็จแล้ว ยินดีด้วย!" (`ann_refine`, `WORLD-MAP.md` §4). Failures are not.
- Gadolinium Ore is also a quest item (`qn_ore`): refining to +4 to +6 uses the same stock.
- Code: `REFINE_STEPS` is the only table (chance, ores, step sizes; the window and the rate list are drawn from it), `refineNeed(piece)`, `rfHit()`.
- Each refine level adds **+4%** to the piece's stats.
- **Refine Ore picture (v28n, NIIQ):** a painting, `images/items/refine_ore.png`. `python3 modular/slice-ores.py` cuts it into `refine_ore.webp` (192 px, used by the game and `REO-Wiki.md`) and replaces the copy inside `wiki.html`. To change it, replace the PNG and run the script again.

## 4. Drops

Every monster has a loot table (`LOOT`). Elites roll their table at ×1.6 chance and also have a bigger chance for gear. **Rare earths (v28c, NIIQ):** a normal monster drops one **shard**, only its Elite drops the full ore; the shard chance is the fifth value of the `LOOT` row and `lootOf(monster, kind)` gives the table that applies. Bosses have fixed extra rewards.

| Source | Typical drops |
|---|---|
| Lumite | Lumite Gel (quest), Pale Spore, Lesser Red Potion |
| Crawlix | Crawlix Shard, Crawlix Claw, Glowmoss |
| Oculoth | Oculoth Lens, Oculoth Iris, Greater Red Potion |
| Nebulite | Nebula Gel, Stardust, Glowmoss |
| Shardback | Amber Shard, Shard Core, Ember Root |
| Cryoculus | Frost Lens, Frozen Iris, Greater Blue Potion |
| Glacilite | Glacial Gel, Frost Spark, Frost Bloom |
| Rimeback | Rime Plate, Rime Bone, Sage Leaf |
| Magnoculus | Magnet Lens, Magnetic Coil, Greater Red Potion |
| Faultcrawler | Fault Shard, Seismic Core, Greater Red Potion |
| Tidewraith | Abyssal Tear, Sunken Glyph, Frost Bloom |
| Strata Golem | Strata Slab, Pressure Crystal, Sage Leaf |
| Cinderling | Cinder Ash, Ember Core, Ember Root |
| Magmaback | Magma Plate, Lava Glass, Greater Red Potion |
| Ashen Sentinel | Scorched Relic, Inferno Shard, Aether Dew, Super Red Potion (3%) |
| Mirelite | Phosphor Gel, Cerium Shard (Elite: Ore), Glowmoss Herb |
| Bogback | Bog Plate, Praseodymium Shard (Elite: Ore), Sage Leaf |
| Phosphoculus | Phosphor Lens, Europium Shard (Elite: Ore), Greater Red Potion |
| Gale Hound | Gale Fang, Lanthanum Shard (Elite: Ore), Greater Red Potion |
| Lodeback | Lodestone Plate, Neodymium Shard (Elite: Ore), Ember Root |
| Stormwraith | Storm Veil, Dysprosium Shard (Elite: Ore), Greater Blue Potion |
| Deepling | Abyssal Ember, Ytterbium Shard (Elite: Ore), Greater Blue Potion |
| Drowned Archer | Drowned Bowstring, Dysprosium Shard (Elite: Ore), Frost Bloom |
| Trench Sentinel | Trench Rune, Holmium Shard (Elite: Ore), Aether Dew, Super Red Potion |
| Scoria Hound | Scoria Fang, Neodymium Shard (Elite: Ore), Greater Red Potion |
| Cinderbow Revenant | Revenant Ash, Samarium Shard (Elite: Ore), Ember Root |
| Pyroclast Magus | Pyroclast Glyph, Promethium Shard (Elite: Ore), Greater Blue Potion, Super Blue Potion |
| Isocrawler | Isotope Shell, Erbium Shard (Elite: Ore), Greater Red Potion |
| Half-Life Magus | Half-Life Glyph, Terbium Shard (Elite: Ore), Super Blue Potion |
| Promethium Colossus | Gamma Core, Promethium Shard (Elite: Ore), Lutetium Shard (Elite: Ore), Super Red Potion |
| Gadolith (boss) | Crystal Heart (quest), Elite Core ×3, Gadolinium Ore ×5, Refine Ore ×2–4, **2 gear pieces** |

**Refine Ore** drops from every monster (chance 2%–12%, ×3 for Elites). The AI-Droid also digs up Gadolinium Ore, Refine Ore and all 15 rare earths (v28a, chances in `AI-DROID.md`). **Gear** drops: normal 3%, Elite 12%, boss 2 pieces.

Gear rarity odds (normal / Elite / boss): ✪ 70 / 45 / 10, ✪✪ 22 / 30 / 30, ✪✪✪ 6 / 15 / 35, ✪✪✪✪ 1.8 / 8 / 20, ✪✪✪✪✪ 0.2 / 2 / 5.
A drop's tier = the monster's level rounded down to a multiple of 10 (v24). Archetype gear is at least Lv 10 (monsters Lv 1–9 drop Lv 10) and at most Lv 50. Beginner gear is Lv 1 (monsters Lv 1–9) or Lv 10 (monsters Lv 10–20).

**Class of a dropped piece (v23f):** monsters **Lv 1–20** (the monster's level, Elite +2; Fields 01–03 and Gadolith) give **Beginner gear for 25%** of their pieces; the other 75% split evenly over Fighter, Ranger, Spellcaster and Supporter (18.75% each). Above Lv 20 only archetype gear drops (25% each). Before v23f Beginner gear never dropped (only the starter set existed). The same split applies to the party drop bonus and to offline idle (by the map's highest monster level). Code: `rollDropGear(L,kind,lv)`, `BEG_DROP_LV` = 20, `BEG_DROP_CH` = 0.25.

## 5. Inventory window (renamed from Bag)

- **Capacity:** 60 slots. Each stack and each equipment piece uses one slot. *(Superseded: see Inventory v17.)*
- **Tabs:** Everything · Equipment · Consumable · Material · Quest. *(Superseded: see Inventory v19.2.)*
- **Grid:** each item shows its icon, count, refine level (**+N at the top-right corner**) and star tier (★ along the bottom) with its frame colour. Refine and stars never overlap.
- **Details:** name, rarity, class and slot, stats (equipment), requirements (✓ / ✗), sell price.
- **Buttons:** *(v19.4: Use / Equip by double-click, Discard removed; v28p: no Refine button, refining is at Captain Veyra — see §3.)*
  - **Use** (consumables).
  - **Equip** (equipment; disabled until all requirements pass). Swapping moves the old piece to the bag.
  - **Sell** (price shown; quantity stepper for stacks, Max button).
  - **Discard** (two taps to confirm).
- Quest items cannot be sold or discarded.
- Equipped pieces are changed from the **Character** window: tap a slot to see the piece, then **Unequip**.

## 6. Open questions
1. Shop stock for the new potions and herbs (only the basics are in the shop now).
2. Stack limit per item and whether consumables should stack past 99.
3. Belt and Bracelet: which stats, and when they unlock.
4. Gear trade and market (see `ECONOMY.md`).
5. Card slots: how cards are found and inserted.
6. **(v19.2; costumes since v24g)** Which other items go in the **Cash** tab. Since v24g the costumes are cash items; the Inventory Expansion Pack is applied at once, so it never enters the bag.
7. **(v24)** Tiers above Lv 50 (Lv 60–90) come later; drops above Lv 50 give Lv 50 for now.


## Inventory v17 (capacity and sorting)
- **Capacity:** 100 slots base. **Inventory Expansion Pack** (Cash Shop tab of the Shop): +20 slots per pack, up to 500 per character. Placeholder price per pack: 40 Tokens (to be reviewed).
- **Pages:** ~~50 cells per page~~ **v19.2: 30 cells per page** (5 × 6), per type tab. The grid always has the same number of cells, so the window never changes size.
- **Auto sort:** type (equipment, consumable, material, quest) > name > stars (high first) > price (high first). Equipment sorts by slot first. New items are added at the end until the next sort.

## v19 materials (Geosyncline and Ruins)
| ID | EN / TH | Sell |
|---|---|---|
| `mat_fault` | Fault Shard / เศษหินรอยเลื่อน | 20 |
| `mat_seismic` | Seismic Core / แกนแผ่นดินไหว | 70 |
| `mat_tide` | Abyssal Tear / หยดน้ำเหวลึก | 24 |
| `mat_glyph` | Sunken Glyph / อักขระจมน้ำ | 85 |
| `mat_strata` | Strata Slab / แผ่นชั้นหิน | 28 |
| `mat_press` | Pressure Crystal / คริสตัลแรงอัด | 100 |
| `mat_cinder` | Cinder Ash / ขี้เถ้าเพลิง | 30 |
| `mat_embercore` | Ember Core / แกนเพลิง | 105 |
| `mat_magma` | Magma Plate / แผ่นหินหลอม | 38 |
| `mat_lavaglass` | Lava Glass / แก้วลาวา | 125 |
| `mat_relic` | Scorched Relic / ซากโบราณไหม้เกรียม | 45 |
| `mat_infernoshard` | Inferno Shard / เศษหัวใจนรก | 160 |

## v22 materials (Ashfall Ruins)
| ID | EN / TH | Sell |
|---|---|---|
| `mat_scoria` | Scoria Fang / เขี้ยวหินภูเขาไฟ | 85 |
| `mat_neodym` | Neodymium Ore / แร่นีโอดิเมียม | 280 |
| `mat_revash` | Revenant Ash / เถ้าวิญญาณ | 100 |
| `mat_samar` | Samarium Ore / แร่ซาแมเรียม | 320 |
| `mat_pyroglyph` | Pyroclast Glyph / อักขระไพโรคลาสต์ | 120 |
| `mat_prometh` | Promethium Ore / แร่โพรมีเทียม | 400 |
| `mat_calheart` | Caldera Heart / หัวใจปล่องภูเขาไฟ (quest item, boss) | 1,500 |

Ashfall drops are in `FIELD-ASHFALL.md` (Lv 41–45 monsters drop tier 40 gear; the Lv 55 boss drops tier 50). A boss's heart item comes from `MON.<boss>.heart` (default Crystal Heart).

Drop chances, Refine Ore chances (6–10%) and sources are in `FIELD-GEOSYNCLINE.md` and `FIELD-RUINS.md`. Gear tier: Lv 26–28 monsters drop tier 20, Lv 30+ drop tier 30. These materials are not quest items and have no use yet (crafting is still open).

## v28a materials (rare earths and the 4 new maps)
The 15 rare earths (`RE15`) each have a full ore and, since v28b, a **shard** (`<id>_s`, sells for 8% of the ore). Ten shards make one full ore in the AI-Droid. Where to dig them, all prices and pictures: `AI-DROID.md`. Gadolinium Ore and its shard are quest items. Normal monsters drop shards; Elites and bosses drop full ore (v28c, table below).

| Map | Monster | Rare earth | Normal: shard | Elite: full ore |
|---|---|---|---|---|
| Phosphor Mire | Mirelite | Cerium | 25% | 12.8% |
| Phosphor Mire | Bogback | Praseodymium | 15% | 8% |
| Phosphor Mire | Phosphoculus | Europium | 6% | 3.2% |
| Magnetic Highlands | Gale Hound | Lanthanum | 25% | 12.8% |
| Magnetic Highlands | Lodeback | Neodymium | 8% | 4% |
| Magnetic Highlands | Stormwraith | Dysprosium | 8% | 4% |
| Abyssal Trench | Deepling | Ytterbium | 30% | 16% |
| Abyssal Trench | Drowned Archer | Dysprosium | 25% | 12.8% |
| Abyssal Trench | Trench Sentinel | Holmium | 25% | 14.4% |
| Ashfall | Scoria Hound | Neodymium | 35% | 19.2% |
| Ashfall | Cinderbow Revenant | Samarium | 30% | 16% |
| Ashfall | Pyroclast Magus | Promethium | 3% | 1.6% |
| Promethium Hollow | Isocrawler | Erbium | 40% | 25.6% |
| Promethium Hollow | Half-Life Magus | Terbium | 35% | 20.8% |
| Promethium Hollow | Promethium Colossus | Promethium | 5% | 3.2% |
| Promethium Hollow | Promethium Colossus | Lutetium | 15% | 8% |

The Magma Gatekeeper always gives 2–3 each of Neodymium and Samarium Ore, and 1 Promethium Ore with a chance of 10% (v28o; the drop lists show the chance). Thulium comes from digging only. In the next table, "Dropped by" for a rare earth means the shard from the monster and the ore from its Elite.

| ID | EN / TH | Sell | Dropped by |
|---|---|---|---|
| `mat_lanth` | Lanthanum Ore / แร่แลนทานัม | 60 | Gale Hound |
| `mat_ceri` | Cerium Ore / แร่ซีเรียม | 45 | Mirelite |
| `mat_prase` | Praseodymium Ore / แร่เพรซีโอดิเมียม | 110 | Bogback |
| `mat_europ` | Europium Ore / แร่ยูโรเพียม | 360 | Phosphoculus |
| `mat_terb` | Terbium Ore / แร่เทอร์เบียม | 370 | Half-Life Magus |
| `mat_dyspro` | Dysprosium Ore / แร่ดิสโพรเซียม | 330 | Stormwraith, Drowned Archer |
| `mat_holm` | Holmium Ore / แร่โฮลเมียม | 340 | Trench Sentinel |
| `mat_erbium` | Erbium Ore / แร่เออร์เบียม | 220 | Isocrawler |
| `mat_thul` | Thulium Ore / แร่ทูเลียม | 380 | digging only |
| `mat_ytterb` | Ytterbium Ore / แร่อิตเทอร์เบียม | 240 | Deepling |
| `mat_lutet` | Lutetium Ore / แร่ลูทีเทียม | 390 | Promethium Colossus |
| `mat_phosgel` | Phosphor Gel / เจลฟอสเฟอร์ | 14 | Mirelite |
| `mat_bogshell` | Bog Plate / แผ่นเกราะบึง | 16 | Bogback |
| `mat_phoslens` | Phosphor Lens / เลนส์ฟอสเฟอร์ | 18 | Phosphoculus |
| `mat_galefang` | Gale Fang / เขี้ยวพายุ | 17 | Gale Hound |
| `mat_lodeplate` | Lodestone Plate / แผ่นหินแม่เหล็ก | 19 | Lodeback |
| `mat_stormveil` | Storm Veil / ผ้าคลุมพายุ | 21 | Stormwraith |
| `mat_abyssember` | Abyssal Ember / ถ่านไฟก้นเหว | 42 | Deepling |
| `mat_drownstring` | Drowned Bowstring / สายธนูจมน้ำ | 48 | Drowned Archer |
| `mat_trenchrune` | Trench Rune / รูนร่องลึก | 55 | Trench Sentinel |
| `mat_isoshell` | Isotope Shell / เปลือกไอโซโทป | 100 | Isocrawler |
| `mat_halfglyph` | Half-Life Glyph / อักขระครึ่งชีวิต | 115 | Half-Life Magus |
| `mat_gammacore` | Gamma Core / แกนแกมมา | 130 | Promethium Colossus |

## Inventory v19.2 (light window; replaces the page size and tabs of v17)
- **Tabs:** Usable · Equipments · Other · Quest · **Cash** (Thai: ใช้ได้ · อุปกรณ์ · อื่น ๆ · เควสต์ · แคช). Opens on Usable. "Other" is the old Material tab.
- **Cash tab:** shows items whose `ITEMDB` entry has `cash:true`. Since v24g these are the costumes (`cos_*`); the Inventory Expansion Pack is applied at once and never enters the bag.
- **Pages:** **30 cells per page** (5 × 6 grid, as in the reference), per tab. Capacity rules (100 base, +20 per pack, max 500) are unchanged.
- **Bulk sell:** **hold an item for 0.45 s** to start selecting (it is ticked). While selecting, tap more items to add or remove them; the footer shows `n selected · total Bytes` and a **Cancel** button. **Sell** sells everything ticked in one action (quest items are skipped, as before). Sell with nothing ticked shows the hint "Hold an item to start selecting." The old "Sell in bulk" toggle button is gone.
- **Sort:** same toggle as before (Name > Rarity in Equipments only > Price); the label reads `Sort by Name / Rarity / Price` (just `Sort` before the first press).
- A normal tap still opens the item window (**v19.4:** now **Item Info**, see the section below).

## Item Info, lock and double-click (v19.4)
Window layout: `UI-UX.md` §19. Rule changes:
- **Use / Equip by double-click** (double-tap on phones) on the Inventory cell or the Item Info icon. The Use and Equip buttons are gone.
- **Lock** (equipment only): button under the icon in Item Info. A locked piece cannot be sold one by one or in bulk (skipped, with a toast). Stored on the piece (`lock:true`), kept when equipped or taken off.
- **Discard is removed.** Sell replaces it. Quest items still cannot be sold.
- **Refine** is not in Item Info (v28p): it is done at Captain Veyra (§3). Pieces in the bag show Compare and Sell only.
- **Compare ON/OFF** toggle replaces the always-on comparison block of v11; when ON, unchanged stats are listed too (with `-`).

## 7. Pocket Dimension: personal storage (v20.4)

- Unlocked by **Basic Skill Lv 5** (`JOBS.md` §1b). Opened only by talking to **Narvis**, who stands in every main town (Gadolinium: west edge of the plaza). Without Lv 5 he explains and sends you away.
- **300 slots** (`STORE_MAX`), counted like the bag: each stack and each equipment piece is one slot. Saved per character in `S.store = {inv, bag}`.
- Window: two tabs, **Bag** and **Dimension**, 10 × 3 cells per page. Click an item to move it to the other side: a whole stack, or one equipment piece. Worn equipment stays worn.
- Quest items cannot be stored. A full side refuses the move with a toast (bag: `inv_full`, dimension: `sto_full`).
- The window closes when you walk more than 5 tiles from Narvis or leave town.

## v24 changes (gear tiers, icons, affixes)

- **Gear tiers (v24).** Beginner gear exists at Lv 1 and Lv 10 only. Archetype gear exists at Lv 10 to 50 in steps of 10. `gearTierOf(arch, lv)` gives the tier; drops, idle and field gear all use it. The Item Info drop line (`mi_gear`) shows the archetype tier. Sets are per tier.
- **Affixes follow the base** of the piece (see §0b): physical gear rolls ATK/CRIT/HIT and physical stats, magic gear rolls MATK/INT/SP/HP. `rollGear` takes its pool from `affWeights(arch)`.
- **Icons redesigned.** Every stackable item (56) has a new drawing that names the object (flasks are coloured by what they restore, with a `+` for HP and a star for SP). Every gear piece is drawn by its **type** (which part: head, overhead, aura, face, body, arm, mainhand, offhand, leg, foot, wrist, finger) in its **class palette** (Beginner leather, Fighter steel and red, Ranger green, Spellcaster violet, Supporter white and gold). The Lv 10–50 looks are unchanged (`TIER_FX`, `TIER_AURA`). Code: `ART`, `GEAR_TYPE_ART`, `GEAR_PAL`, `gearArt()`, `itemArt()`. The static copies in `images/items/` are regenerated from the same art.
- **Two potions for the Lv 40+ range:** Super Red Potion (`red_x`, +1,000 HP) and Super Blue Potion (`blue_x`, +500 SP). Both are in the Usable tab and drop from Ashfall monsters.
- **Wiki:** the Equipment tab has tier pills per class (Beginner: Lv 1, 10; archetypes: Lv 10–50). The Items count is 1,320.
- **Cash tab:** empty until v24g; now it holds the costumes (see §6).
- **Superseded:** the "drop tier" rules in the v19, v22 and v23f sections still apply, except that Beginner now drops at Lv 1 or 10 only (not at every level).

## v24l: class stripe and better / worse arrows on gear cells (NIIQ)

- **Class stripe (NIIQ picked option C, without the check mark).** Every gear piece, in the bag (Inventory, tablet grid and classic window) and in the worn slots (tablet character card and the classic Character window), has a 5 px stripe in its **class colour** along the left edge of its cell: Beginner grey `#9a8f84`, Fighter red `#e0463a`, Ranger green `#36a852`, Spellcaster violet `#8a5cf0`, Supporter amber `#f0a81c` (`GEAR_CC`; stronger than the icon's own tile tint `GEAR_TINT`, which is unchanged). It is an inset shadow on `.gc::before`, so it follows the rounded corners.
- **Arrows.** Every piece **of your own class** in the bag shows a small triangle at the top left, right of the stripe: **green ▲** = wearing it would raise your **CP**, **red ▼** = it would lower your CP, no mark = no change. Other classes' pieces get no arrow (you cannot wear them). A level- or stat-locked piece of your class still gets its arrow, so you can see an upgrade coming. Hidden while the cell is picked for bulk sell (the pick ✓ takes that corner).
- How it is worked out: CP with the piece swapped in (the slot `equipSlotOf` would use) minus CP now (`cpV`, the number on the character card). Paired types (wrist, finger) are compared with an empty slot of the pair if there is one, otherwise with the worn piece whose swap gains the most.
- **Cell layout (no overlaps).** A gear cell is three rows: a **top row** (left, right of the stripe: the arrow in the bag, **Lv N** in a worn slot; right: **+refine**), the **icon** (tablet: 30 px, 26 px on screens under 720 px tall; classic windows: the icon box is 22–82% of the height), and the **stars** along the bottom (centred right of the stripe). A **lock** sits on the left side beside the icon, and the icon of a locked piece moves right to make room. Checked with arrow + lock + `+10` together, five stars, and the Lv / +refine pair on worn slots.
- Code: `GEAR_CC`, `gCmpMark(e)` (cached per piece + refine + class + level + stats + worn set; at most 24 ms of CP work per grid render, `gCmpStart()`, the rest is done on the next tick and the window redraws), `gCellMark(e)` (classes `gc gc-<class> mine|other`, `--cc`), `tbSlot` / `eqSlot` add `gc gc-<class>` and `--cc`; `tbChar`'s slot placer now merges its grid position into the slot's own `style` (before, a second `style` attribute was dropped, so worn slots lost `--rc`). `gearMods(eq)` takes an optional worn set. Strings `inv_better` / `inv_worse` (tooltips). CSS block `v24l` (`.gc::before`, `.gc-arr.up` / `.down`).
