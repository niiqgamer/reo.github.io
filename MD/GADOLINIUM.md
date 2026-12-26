# Gadolinium — Town of Beginnings

> Part of the REO docs. Rules and glossary live in `REO-INSTRUCTIONS.md`.
> Thai: **แกโดลิเนียม — เมืองแห่งการเริ่มต้น**

Every new character starts here as a **Beginner (C0)**, in front of the Gadolinium Crystal at the center of the map.

---

## 1. Map spec

Grid **98 × 98** tiles (2× the old 49 × 49 town). Center **(49, 49)**; spawn at **(54.5, 54.5)**, just in front of the monument.

| Feature | Location (tiles) | Notes |
|---|---|---|
| Main walkways | 4 tiles wide (rows/columns 47–50) | Modular alloy deck panels with cyan perimeter trim, edge to edge |
| Central Hub Plaza | circle radius 11.5 around (49, 49) | Titanium-silver colony hub deck, radial cyan/violet energy conduits, docking rings, steel curb, 12 solar beacon pylons on the rim |
| Gadolinium Crystal monument | center (49, 49), blocked radius 4.4 | An excavation kept as a monument (v27b, `drawCrystal`, `PIT`). The settlers dug the crystal up, found it too big to lift, and built the town around the dig. Open pit (opening radius 3.95, 3 soil terraces, floor 62 px below the plaza) with ladders, a scaffold, an ore cart and raw gadolinium seams; the giant crystal is still rooted in its rock and rises about 290 px above the plaza. Slate curb with gold trim and a glass balustrade, 4 lifting masts with chains and a gold harness, a founding stone at the front. The crystal fades to 42% while the player stands behind it. Interactable |
| Supply Kiosk ring | 8 modular trade pods at radius 14.5 between the roads | Metallic trade consoles with holographic/solar canopies and glowing supply canisters |
| Adventurers’ Guild (Command Center) | x 26, y 26, 5 × 4 | Multi-tier ceramic-white modular HQ with Kapton thermal foil panels, pressurized airlock, twin roof solar wings, observation bridge, radar dish and comms mast |
| Tool Dealer (Research & Supply Station) | x 58, y 30, 3 × 3 | Modular research station with exterior telemetry display, Kapton panel, pressurized airlock, and roof parabolic satellite dish |
| Silver Moon Inn (Living Quarters Biodome) | x 60, y 58, 4 × 4 | Large ribbed aerospace habitat dome with portholes, glass skylight crown, pressurized airlock, and attached Kapton thermal utility pod |
| Ironhart Forge (Fabrication Foundry) | x 30, y 58, 4 × 3 | Reinforced industrial foundry with Kapton radiation shields, warm furnace viewports, twin heat-exchanger cooling towers with vapor plumes |
| Colony Modules (10 houses) | 10 modules, 3 × 3 each (see `HOUSES` in `buildTown`) | 5 alternating space settlement styles: Ribbed Habitat Dome (`dome`), Geodesic Domed Colony (`biodome`), Arched Hydroponic Greenhouse (`greenhouse`), Research Station (`research`), and Modular Hab Pod (`hab`) |
| Spaceport Landing Pads | (65, 39) Pad 01 and (32, 36) Pad 02, 3 × 3 each | Octagonal hazard-striped alloy landing pads with corner beacon bollards and conical spacecraft landers (`01`, `02`) |
| Colony Props | Around plaza, buildings and pads | Solar panel arrays (`solar`), 6-wheeled planetary rovers (`rover`), comms/radar towers (`dish`), pressurized O2/cryo cylinders (`barrel`), aerospace cargo containers (`crate`), solar beacon pylons (`lamp`) |
| Reservoir Basins | (74, 24) radii 6.7 × 4.8 and (20, 82) radii 4 × 3 | Metallic alloy rim with sensor buoys; blocked |
| Outer alien forest edge | outer 4 tiles + wilds (>26 tiles from center) | Alien trees, glowing mushrooms, and alien flora ring the colony; road gaps act as gates |
| East gate | (95, 49) | → Field 01 |
| West gate | (2, 49) | → Path to the Geosyncline. Holographic warning beacon at (4, 45). Needs Lv 25+ and CP 2,000+ |
| South gate | (49, 95) | → Road to the Ruins. Holographic warning beacon at (45, 93). Needs Lv 30+ and CP 3,000+ |

Every building airlock connects to the main walkway with a modular alloy path.

The ground texture is drawn in chunks of up to 2048 px (`groundGen` / `groundChunk`) and its scale drops on big maps to stay inside a memory budget (`groundScale`). Every device keeps only the current map and the one ahead in memory.

---

### Map art styles (v25f, fields v26d)
Settings > Graphic > **Map art** (`S.townArt`: `cur`, `deco`, `lowpoly`, `origami`) redraws Gadolinium without changing the layout, tiles, collisions or NPC spots. The plaza and crystal stay centred on `CRY` (49, 49).
- **Current:** the normal town art. The excavation-pit monument (v27b) exists only in this style; the other three keep their own crystal.
- **Art Deco** (canvas 2D): green lawn panels, cream paving with granite curbs and brass inlay, brass chevrons on the roads pointing to the crystal, a terrazzo sunburst plaza. The Guild is a stepped tower with a spire, the Smith has two fluted chimneys, the landing pad (32, 36) becomes a mooring mast with a zeppelin. Lamps become deco lamps, stalls become kiosks, trees become topiary.
- **Low-poly** (3D, dusk light): faceted terrain, raised road slabs, a faceted crystal on a two-tier dais, crystal and lamp point lights, baked sun shadows.
- **Origami** (3D, paper): waterbomb-creased paper sheets, kraft road strips, a pleated plaza rosette, a folded crystal lantern, paper grain and fold lines.
Portals, warning signs, NPCs and players keep their normal look in every style.

**v26d:** Origami also redraws all six fields (each `FIELD-*.md` has its paper look). Art Deco and Low-poly are town only: fields keep their normal look with them.

**v28l, Origami Eye Stalks:** the 13 `eye` props are the paper version of the eyes in the Current look (`drawEye`). Stem, leaf cup and ball are part of the ready-made sprite (`O.prop.eye`; ball centre 47 px up, radius 15.5 px, `O.EYE`, times the prop's size). `TA.eye` sways that sprite (±3 px) and draws the live parts on it: the iris turns to the player's face, up to about 45° (full turn from 110 px away, looking ahead when the player is right on top), teal or pink per stalk; the lid closes for 0.3 s every 5.2 s. In Art Deco and Low-poly the eyes do not move.

**v28i:** the Origami town (v28j: every Origami map) is loaded as ready-made pictures (`images/maps/baked/`, made by `node map-bake.js`). After changing a map layout or the origami art, run the tool again; until then a changed layout is built on the device (`LOADING.md`).

## 2. NPCs

| ID | Name (EN / TH) | Anchor tile | Role |
|---|---|---|---|
| `lumi` | Guide Lumi / ผู้นำทาง ลูมิ | (55, 43), beside the monument | Starter quest giver. Look: silver-white bob, cap with violet goggles, lavender and cream explorer jacket and trousers, satchel, glowing cyan map tablet, one hand held out in welcome |
| `bors` | Bors the Merchant / พ่อค้าบอร์ส | (61, 36), Tool Dealer path | Potions, Byte shop. Look: stout, laughing, bearded merchant with pointed ears, brass goggles on a cap, mustard vest over a brick-red shirt, huge backpack with bedroll and lanterns, potions on the belt, thumbs-up |
| `veyra` | Captain Veyra / กัปตันเวย์รา | (37, 62), Forge path | **Refines equipment** (v28p: the only place; talking opens the Refine Forge, `ITEMS.md` §3). Name tag REFINE / ตีบวก / 精錬. Look: short red hair, burgundy forge apron with emblem, heavy gauntlets and boots, tool pouches, one hand on a big steel warhammer that stands on the ground |
| `helper` | Archetype Helper Sera / ผู้แนะแนวอาร์คีไทป์ เซร่า | (57, 63), Inn path | Teaches the 4 archetypes; takes the Archetype Trial turn-in (the trial starts automatically at Job Lv 10 with Basic Skill Lv 10). Look: high wavy dark-purple ponytail with gold rings, layered white-and-lavender coat, gold trim and earrings, glowing violet crystal floating over the open hand |
| `narvis` | Narvis / นาร์วิส (role tag POCKET DIMENSION) | (41, 57), west edge of the plaza (`NARVIS_AT`) | Opens the Pocket Dimension (personal storage) for Basic Skill Lv 5+ (`ITEMS.md` §7). Every main town gets its own Narvis. Look: teal hair, layered charcoal-and-mint cloak with a diamond talisman, stone portal ring with 3 cyan crystals floating over the open hand |

**Painted NPCs (v25q).** All 5 town NPCs are painted, in every hero style and town art style. `node modular/npc/slice-npc.js` cuts `modular/npc/NPC_*.png` into `modular/npc/parts/<id>.webp` (body, floating prop and closed eyes in one sheet) and `modular/npc/parts/<id>_face.webp` (dialogue portrait), ~25–50 KB each, and prints the `NPC_ART` table of `TOWN_NPC` in `index.html`. `NPC_FIT` holds the height (61–66 px at scale 1, drawn at `CHAR_K` = 1.6), the side the painting looks to, the shadow and the glow colour.
- They breathe (7 steps, feet on the ground), blink (Bors laughs with closed eyes, so he does not), turn to the player, and the crystal of Sera and the ring of Narvis float with a soft glow. Same thin dark rim (0.4 px, `#251a33`) as the painted heroes.
- Each picture is made once for the current zoom and drawn on whole screen pixels, so it stays crisp and costs almost nothing per frame.
- Until the pictures are loaded, or if they fail, the v25c code drawings are shown (`DRAWERS`), also in the dialogue. Nameplate height: `PLATE_Y`.

`placeTownNpcs` snaps each NPC to the nearest free road or plaza tile and marks a non-overlapping clearance zone in `town.blk` (`NPC_OCC_OFFS`: the 3×3 tile ring around each NPC plus five front isometric occlusion tiles: `(ix+2, iy+1)`, `(ix+1, iy+2)`, `(ix+2, iy+2)`, `(ix+3, iy+2)` and `(ix+2, iy+3)`), so neither the player nor wandering townspeople can stand on or visually block an NPC. Clicking an NPC (`talkTo` → `npcTalkSpot`) routes the player to a clean non-occluding side tile beside the NPC and opens dialogue within 3.6 tiles.

**Zone aura (v25s).** `NPC_AURA` draws the clearance zone on the ground, under every character and prop: a smooth egg shape (146 × 136 px at zoom 1) with a bright edge, a light fill and a wave of light running from the NPC to the edge. With `prefers-reduced-motion` it stands still.
- Colours (`NPC_AURA_COL`): Lumi cyan `#12b4cc`, Bors amber `#f09a14`, Veyra red `#e8463c`, Sera violet `#9a55f2`, Narvis green `#10b48c`.
- The curve holds the centre of every blocked tile and of no free tile. If `NPC_OCC_OFFS` changes, change the curve too and check it with `__reo.NPC_AURA.inside(dx, dy)`.
- Cost: two small pictures per NPC, painted once, then 2 `drawImage` calls per visible NPC (about 0.05 ms of script per frame for 3 NPCs on the test desktop).

NPCs face the player within 3.5 tiles. Click an NPC → walk to an adjacent tile → dialog opens on arrival.

**Planned NPCs** (see `JOBS.md`, `CORE-LOOP.md`): archetype change quest givers (4, likely at the Adventurers’ Guild), card NPC at Ironhart Forge, daily dungeon gatekeeper.

---

## 3. Starter quest — “A New Beginning / จุดเริ่มต้นใหม่”

| Stage | Objective | Reward |
|---|---|---|
| 0 | Talk to Guide Lumi | +40 Base EXP |
| 1 | Visit Bors at the Tool Dealer | +5 Red Potions, +60 Base EXP |
| 2 | Touch the Gadolinium Crystal | Light pillar, +180 Base EXP |
| 3 | Complete | Leads into the C0 → C1 path |

The current target shows a bouncing gold **!**. The quest tracker’s **Go** button auto-walks to it.

---

## Open questions

1. Job EXP rewards for the starter quest.
2. Where each of the 4 archetype change quests starts (all at the Guild, or one NPC per archetype around town?).
3. Is the Gadolinium Crystal a save/respawn point or teleporter?
