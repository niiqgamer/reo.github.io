# Equipment Slots (14 positions, 12 gear types) and the hand-off for new items

> Part of the REO docs. Status (v23k): **14 worn positions, 12 gear types, items for all 5 classes in every type** (60 designs: names in EN, TH and JP, a drawing each, stats, drops and set bonuses). Wrist and finger pieces have a right and a left position. The checklist in §3 is kept for future types.

## 1. The fourteen positions (v23k, NIIQ)

Listed in screen order: left to right, top to bottom on the character card.

| # | Position id | Gear type | EN label | TH label | Screen position | Items |
|---|---|---|---|---|---|---|
| 1 | `head` | `head` | Head-gear | ศีรษะ | top row, 1 | Cap, Iron Helm, Feather Cap, Wizard Hat, Halo Crown (was Top Headgear) |
| 2 | `overhead` | `overhead` | Overhead-gear | เหนือศีรษะ | top row, 2 | **new:** Sprout Charm, Battle Crest, Hawk Feather, Arcane Orbit, Seraph Halo |
| 3 | `aura` | `aura` | Aura-gear | ออร่า | top row, 3 | **new:** Faint / Battle / Wind / Mana / Holy Aura |
| 4 | `face` | `face` | Face-gear | ใบหน้า | top row, 4 | Cloth Mask, Visor, Scout Mask, Veil, Blessed Veil (was Mid Headgear; stats-only — not rendered on the character's face in 2.5D) |
| 5 | `body` | `body` | Body-gear | ลำตัว | left, row 2 | Tunic, Plate Armor, Hunter Vest, Arcane Robe, Cleric Vestment (was Armor) |
| 6 | `arm` | `arm` | Arm-gear | แขน | right, row 2 | Cloth Gloves, Iron Gauntlets, Archer Gloves, Rune Gloves, Blessed Gloves (was Lower Headgear: collars became gloves) |
| 7 | `mainhand` | `mainhand` | Mainhand-gear | มือหลัก | left, row 3 | Knife, Greatsword, Longbow, Crystal Staff, Holy Mace (was Weapon) |
| 8 | `offhand` | `offhand` | Offhand-gear | มือรอง | right, row 3 | Buckler, Tower Shield, Leather Buckler, Arcane Ward, Grace Aegis (was Shield) |
| 9 | `leg` | `leg` | Leg-gear | ขา | left, row 4 | Traveler's Pants, Plate Greaves, Scout Leggings, Mage Skirt, Cleric Skirt (was Garment: cloaks became leg pieces) |
| 10 | `foot` | `foot` | Foot-gear | เท้า | right, row 4 | Boots, Sabatons, Swift Boots, Slippers, Sandals (was Shoes) |
| 11 | `wristR` | `wrist` | Right-Wrist-gear | ข้อมือขวา | bottom row, 1 | Bracelets (was Bracelet) |
| 12 | `wristL` | `wrist` | Left-Wrist-gear | ข้อมือซ้าย | bottom row, 2 | the same pieces as the right wrist |
| 13 | `fingerR` | `finger` | Right-Finger-gear | นิ้วขวา | bottom row, 3 | Rings (was Ring) |
| 14 | `fingerL` | `finger` | Left-Finger-gear | นิ้วซ้าย | bottom row, 4 | the same pieces as the right finger |

Code: `GEAR_TYPES` (12 types), `EQ_SLOTS` (14 positions), `SLOT_TYPE` / `slotType()` (position → type), `TYPE_SLOTS` (wrist and finger → their two positions), `SLOT_LAYOUT` (`top`, `left`, `right`, `bottom`). The Item Info pill shows the gear type for a bag piece and the exact position for a worn one.

**Equipping a wrist or finger piece** goes to the first empty side (right first); when both are full it replaces the right one. Item Info's Compare compares with the piece it would replace (nothing when a side is free).

**Empty positions** show a grey line icon of what goes there (crown, halo over a head, aura, mask, shirt, glove, dagger, shield, legs, shoe, beads, ring); the paired positions add a small R / L.

**Starter gear** (new character, new archetype set): one piece of every type except Overhead and Aura, wrist and finger on the right side.

## 2. Migration from the 10-slot layout (v23k)

Item ids keep the gear type in their 3rd field. Ids saved before v23k carry the old slot name; `gParse()` reads them through `GEAR_OLD`, and on load `sanitizeGear()` rewrites every id in the bag, the worn set and the Pocket Dimension (`gMig()`), and moves worn pieces to the new keys (`EQ_OLD`):

| Old slot / key | New type | New position |
|---|---|---|
| `headTop` | `head` | `head` |
| `headMid` | `face` | `face` |
| `headLow` | `arm` | `arm` |
| `armor` | `body` | `body` |
| `weapon` | `mainhand` | `mainhand` |
| `shield` | `offhand` | `offhand` |
| `garment` | `leg` | `leg` |
| `shoes` | `foot` | `foot` |
| `ring` | `finger` | `fingerR` |
| `bracelet` | `wrist` | `wristR` |
| legacy `legs` (before v15) | `leg` | `leg` |
| legacy `offhand` (before v15) | `offhand` | `offhand` |
| legacy `necklace` (before v15) | `wrist` | `wristL` |

A piece's stats are unchanged by the rename (each type uses the formula of the slot it replaced). Power goes up only by what is worn in the four new positions (Overhead, Aura, the second wrist, the second finger). A piece that does not fit its position goes back to the bag.

## 3. What the next model must add per new gear type

An item id is `gear|<class>|<type>|<tier level>|<rarity 1-5>|<set 0-2>`. For a new type add all of these in `index.html`:

1. **Type and position**: add it to `GEAR_TYPES`, its position(s) to `EQ_SLOTS` and `SLOT_LAYOUT`, and (if it has two sides) to `SLOT_TYPE` / `TYPE_SLOTS`. Labels `sl_<type>` and `sl_<position>` in `D2.en` / `D2.th` and the JP table, and an empty-slot icon in `SLOT_EIC`.
2. **Names**: `V23K_NAMES[<class>].<type> = ["English","ไทย"]` for all 5 classes, and the Japanese in `JPX` keyed by the English name.
3. **Art**: `GEAR_ART[<class>].<type>` (48×48 viewBox; see `item-art-sheet.html`). Tier looks (Lv 10–50) and the rarity frame are added by the game.
4. **Stats**: a `case "<type>":` in `gStats()` from `m = (3 + Lv×0.8) × rarity multiplier × (1 + 0.04×refine)`.
5. **Drops**: `ITEM_SLOTS` is `GEAR_TYPES`, so every type drops.
6. **Requirements** (generic): level = tier, class, and a primary-stat requirement. Change `gReqs()` only if a type needs something special.
7. **Sets**: the 3 set themes per class apply to every type (3 and 6 pieces; a full set is now 14 pieces).
8. **Item art sheet** (`item-art-sheet.html`), `ITEMS.md` and the wiki should list the new designs.

## 4. Stat budget (per piece before roll)

With `m` as above: Mainhand ATK m×2.2 (Spellcaster: MATK); Body DEF m×0.9, HP m×6; Head DEF m×0.6, HP m×4, FLEE m×0.3; Face HP m×4, SP m×2.5; Arm DEF m×0.4, SP m×3; Leg DEF m×0.5, HP m×5; Foot DEF m×0.5, FLEE m×0.6; Offhand DEF m×0.9 and a hard-DEF %; Wrist CRIT m×0.1, HP m×6; Finger CRIT m×0.08, HIT m×0.3; **Overhead** HP m×3, SP m×2; **Aura** FLEE m×0.4, CRIT m×0.05. Every piece also gives its class's primary stat m×0.35. Every Beginner piece also gives HIT m×0.4 (v24i).

## 5. Check list before shipping new items
- Equip a new piece: stats appear in Status, CP changes, Compare shows the differences.
- Old saves still load and land in the right positions.
- Stars never overlap the Lv / +N labels.

## 6. Open questions
1. Overhead and Aura are drawn only as icons; the hero sprite does not show them yet.
2. Title on the tablet character card is a mockup (see `UI-UX.md` §32b). Costume slots work since v24d (Wings only so far; see "Costumes" below).

## 7. Costumes (v24d; cash items since v24g)
- Four costume slots: **Head, Clothes, Weapon, Wings** (`COS_SLOTS`). Costumes are looks only: no stats, no CP.
- **v24g: every costume is a cash item** (NIIQ). Item id `cos_` + the costume key in `ITEMDB` (`t:"cos"`, `cash:1`), so it shows in the bag's **Cash** tab, stacks, can be moved to the Pocket Dimension storage, and cannot be sold (Sell is greyed out, price "—").
- **Job rule (v24g, NIIQ):** Head, Clothes and Wings costumes fit every job. A **weapon costume fits only its job** (`COS[k].job`, a `PXJ` key): only that job can buy it (others get "Only a Spellcaster can use this costume. Please buy it on a Spellcaster character.") and wear it; on a job change a worn weapon costume of the old job goes back to the bag (`reconcileGear`). It is drawn only on that job.
- Catalog `COS` (key → slot, Token price `y`, icon, `job`; v24m: `px` = the look a Head / Clothes costume draws into the hero frame, `wr` = the renderer of a Weapon / Wings costume (`PXS`, `PXK`, `PXW`, `PXL`, looked up in `COSR`), `smoke` = the cloak's smoke layer `PXM`, `set` = the set it belongs to). Worn costumes: `S.cos = {on:{slot:key}}`; the worn one is **not** in the bag.
- Bought in the Shop's **Cash Shop** tab ("Costumes" heading, `cosBuy`) for Tokens; the costume goes into the bag (bag full: refused, nothing charged).
- **Wear** (`cosWear`): double-click the item, the **Wear** button in Item Info, or the Character window's Costume tab. It leaves the bag; a costume already in that slot goes back into the bag. **Take off** (`cosOff`): tap the worn costume slot on the character card, or **Remove** in the Costume tab; it goes back into the bag (needs a free cell unless one is already there). An empty costume slot wears the first fitting costume from the bag, or points to the Cash Shop.
- Saves from v24d–f (`S.cos.own`): costumes bought but not worn become one item each in the bag; worn ones stay worn (`cosMigrate`).
- | Costume | Item id | Slot | Price | Fits | Drawn by |
  |---|---|---|---|---|---|
  | Wings of Pure Light / ปีกแห่งแสงบริสุทธิ์ (`wingWhite`) | `cos_wingWhite` | Wings | 60 Tokens (placeholder) | every job | `PXW` on the pixel hero (`PIXEL-HEROES.md`) |
  | Frost Crystal Staff / คทาคริสตัลน้ำแข็ง (`staffCrystal`, v24f) | `cos_staffCrystal` | Weapon | 80 Tokens (placeholder) | Spellcaster only | Painted staff in the Painted style (v25x), `PXS` on the pixel hero, in place of the job's staff |
  | Death Warden's Skull Hood / ฮู้ดกะโหลกผู้คุมความตาย (`wardenHood`, v24m) | `cos_wardenHood` | Head | 70 Tokens (placeholder) | every job | inside the hero frame (`PXH`, `px:"skull"`); hides hair and headgear |
  | Death Warden's Smoke Cloak / ผ้าคลุมควันมืดผู้คุมความตาย (`wardenCloak`, v24m) | `cos_wardenCloak` | Clothes | 90 Tokens (placeholder) | every job | inside the hero frame (`PXH`, `px:"cloak"`) + smoke layer `PXM`; hides the clothes, legs and feet |
  | Death Warden's Scythe / เคียวแดงดำผู้คุมความตาย (`wardenScythe`, v24m) | `cos_wardenScythe` | Weapon | 100 Tokens (placeholder) | Fighter only | `PXK` on the pixel hero, in place of the greatsword |
  | Death Warden's Chain Wings / ปีกโซ่ตรวนผู้คุมความตาย (`wardenChains`, v24m) | `cos_wardenChains` | Wings | 90 Tokens (placeholder) | every job | `PXL` on the pixel hero (the `PXW` wing rig) |
- **Painted style (v25z):** all four Death Warden pieces use painted art there (`PIXEL-HEROES.md`); the table above names the pixel renderers.
- **Sets (v24m):** the four Death Warden pieces (`set:"warden"`) are bought and worn one by one; there is no set bonus (looks only).
- Drawn on the pixel hero, which every player is since v24e, so **other players see your costumes** and you see theirs (the simulated players in town carry their own `cos`; every third wears the wings, every Spellcaster carries the crystal staff, every Fighter the Death Warden's scythe, and the 6th player wears the whole Death Warden set). Not drawn on the head portraits.
- Storage is per character for now, so passing a costume to another character needs shared storage or trading, which are not built yet.
- Test helper: Settings → Other → **+100 Tokens (test)**.
- Preview sheets: `costume-wings.html`, `costume-staff.html`, `costume-warden.html` (Death Warden set).
